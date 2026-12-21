/** Private, cross-session bookmarks. Only submitting a discussion draft involves the model. */
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, isAbsolute, join } from "node:path";
import type { ExtensionAPI, ExtensionCommandContext } from "@earendil-works/pi-coding-agent";

interface Bookmark {
	text: string;
	createdAt: string;
	cwd: string;
	sessionId: string;
	sessionName?: string;
}

const openSuffix = ".open.json";
const resolvedSuffix = ".resolved.json";

/** Resolve the local data directory, ignoring relative XDG paths. */
function bookmarkDirectory(): string {
	const dataHome = process.env.XDG_DATA_HOME;
	if (dataHome && isAbsolute(dataHome)) return join(dataHome, "pi", "park");
	return join(homedir(), ".local", "share", "pi", "park");
}

/** Publish a complete bookmark atomically. One file per entry avoids cross-session lost writes. */
async function saveBookmark(directory: string, bookmark: Bookmark): Promise<void> {
	await mkdir(directory, { recursive: true, mode: 0o700 });
	const name = join(directory, randomUUID());
	const pending = `${name}.tmp`;
	try {
		await writeFile(pending, `${JSON.stringify(bookmark, null, 2)}\n`, { flag: "wx", mode: 0o600 });
		await rename(pending, `${name}${openSuffix}`);
	} finally {
		await rm(pending, { force: true });
	}
}

/** Recognize missing files without hiding other filesystem errors. */
function isMissing(error: unknown): boolean {
	return error instanceof Error && "code" in error && error.code === "ENOENT";
}

/** Read the requested set, newest first. An entry may move or disappear in another session. */
async function readBookmarks(directory: string, suffix: string) {
	const files = await readdir(directory, { withFileTypes: true }).catch((error: unknown) => {
		if (isMissing(error)) return [];
		throw error;
	});
	const bookmarks: { file: string; bookmark: Bookmark }[] = [];
	for (const file of files) {
		if (!file.isFile() || !file.name.endsWith(suffix)) continue;
		let content: string;
		try {
			content = await readFile(join(directory, file.name), "utf8");
		} catch (error) {
			if (isMissing(error)) continue;
			throw error;
		}
		const bookmark: Partial<Bookmark> | null = JSON.parse(content);
		if (
			!bookmark ||
			typeof bookmark.text !== "string" ||
			typeof bookmark.createdAt !== "string" ||
			typeof bookmark.cwd !== "string" ||
			typeof bookmark.sessionId !== "string" ||
			(bookmark.sessionName !== undefined && typeof bookmark.sessionName !== "string")
		) {
			throw new Error(`Invalid bookmark file: ${file.name}`);
		}
		bookmarks.push({ file: file.name, bookmark: bookmark as Bookmark });
	}
	return bookmarks.sort((a, b) => b.bookmark.createdAt.localeCompare(a.bookmark.createdAt));
}

/** Strip terminal control characters without altering the on-disk text. */
function displayText(text: string): string {
	return text.replace(/\t/g, "    ").replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, "");
}

/** Browse one set and act on the selected bookmark, with no agent turn. */
async function browseBookmarks(ctx: ExtensionCommandContext, directory: string, history: boolean): Promise<void> {
	if (!ctx.hasUI) throw new Error("Browsing bookmarks requires an interactive or RPC session.");
	let suffix = openSuffix;
	let title = "Parked bookmarks";
	if (history) {
		suffix = resolvedSuffix;
		title = "Resolved bookmarks";
	}
	const actions = ["View", "Discuss"];
	if (!history) actions.push("Resolve");
	actions.push("Drop");
	const entries = await readBookmarks(directory, suffix);
	if (entries.length === 0) {
		ctx.ui.notify(`No ${title.toLowerCase()}.`, "info");
		return;
	}

	const options = entries.map(({ bookmark }, index) => {
		const preview = displayText(bookmark.text).replace(/\s+/g, " ").slice(0, 100);
		return `${index + 1}. [${displayText(basename(bookmark.cwd))}] ${preview}`;
	});
	const selected = await ctx.ui.select(title, options);
	if (selected === undefined) return;
	const entry = entries[options.indexOf(selected)];
	if (!entry) return;

	const { bookmark, file } = entry;
	const path = join(directory, file);
	const session = bookmark.sessionName || bookmark.sessionId;
	const details = displayText(`${bookmark.text}\n\nParked: ${bookmark.createdAt}\nFrom: ${bookmark.cwd}\nSession: ${session}`);
	const action = await ctx.ui.select(selected, actions);
	switch (action) {
		case "View":
			ctx.ui.notify(details, "info");
			break;
		case "Discuss":
			ctx.ui.setEditorText(`I'd like to discuss this parked bookmark. Don't make changes yet.\n\n${details}`);
			break;
		case "Resolve":
			await rename(path, join(directory, `${file.slice(0, -suffix.length)}${resolvedSuffix}`));
			ctx.ui.notify("Bookmark resolved. Find it with /park --history.", "info");
			break;
		case "Drop":
			if (!(await ctx.ui.confirm("Drop this bookmark?", "This permanently removes it."))) return;
			await unlink(path);
			ctx.ui.notify("Bookmark dropped.", "info");
			break;
	}
}

/** Register /park for literal capture, browsing, and resolved history. */
export default function park(pi: ExtensionAPI) {
	pi.registerCommand("park", {
		description: "Save a bookmark, browse parked bookmarks, or view --history",
		handler: async (args, ctx) => {
			const directory = bookmarkDirectory();
			const text = args.trim();
			if (!text || text === "--history") {
				await browseBookmarks(ctx, directory, text === "--history");
				return;
			}
			await saveBookmark(directory, {
				text,
				createdAt: new Date().toISOString(),
				cwd: ctx.cwd,
				sessionId: ctx.sessionManager.getSessionId(),
				sessionName: ctx.sessionManager.getSessionName(),
			});
			if (ctx.hasUI) ctx.ui.notify("Parked. Use /park to find it later.", "info");
		},
	});
}
