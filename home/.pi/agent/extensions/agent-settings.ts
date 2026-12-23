/** Pi controls for the state files Claude Code's agent-settings mod also changes. */
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { type ExtensionAPI, getSettingsListTheme } from "@earendil-works/pi-coding-agent";
import { SettingsList } from "@earendil-works/pi-tui";

const settings = [
	{
		id: "autocommit",
		label: "Autocommit",
		description: "Commit finished, checked work. Does not commit anything now.",
		marker: "autocommit-off",
		markedValue: "off",
	},
	{
		id: "post-task-review",
		label: "Post-task review",
		description: "Ask a subagent to review substantial changes before wrapping up.",
		marker: "post-task-review-on",
		markedValue: "on",
	},
] as const;

type Setting = (typeof settings)[number];
type Value = "on" | "off";
const stateDir = join(homedir(), ".local", "state", "agents");

// Autodocs has modes rather than on/off, so it is stored as a word in a file
// instead of a marker. AGENTS.md defines what each mode allows.
const autodocsModes = ["strict", "isolated", "fix", "full"] as const;
type AutodocsMode = (typeof autodocsModes)[number];
const defaultAutodocsMode: AutodocsMode = "fix";
const autodocsFile = join(stateDir, "autodocs");
const autodocsLabel = "Autodocs";
const autodocsDescription =
	"strict: no doc changes. isolated: own docs in .agent-docs/. fix: also correct wrong docs. full: no limits.";

/** Return the opposite state for a toggle. */
function opposite(value: Value): Value {
	if (value === "on") return "off";
	return "on";
}

/** Read the current state, including changes made outside Pi. */
function readValue(setting: Setting): Value {
	if (statSync(join(stateDir, setting.marker), { throwIfNoEntry: false })) {
		return setting.markedValue;
	}
	return opposite(setting.markedValue);
}

/** Set the requested state without running the behavior it controls. */
function writeValue(setting: Setting, value: Value): void {
	const marker = join(stateDir, setting.marker);
	if (value === setting.markedValue) {
		mkdirSync(stateDir, { recursive: true });
		writeFileSync(marker, "", { flag: "a" });
	} else {
		rmSync(marker, { force: true });
	}
}

/** Return whether a string names an autodocs mode. */
function isAutodocsMode(value: string): value is AutodocsMode {
	return (autodocsModes as readonly string[]).includes(value);
}

/** Read the saved autodocs mode, or the default when none is saved. Unknown text is returned as-is so it shows up. */
function readAutodocsMode(): string {
	if (!existsSync(autodocsFile)) return defaultAutodocsMode;
	return readFileSync(autodocsFile, "utf8").trim();
}

/** Save an autodocs mode. */
function writeAutodocsMode(mode: AutodocsMode): void {
	mkdirSync(stateDir, { recursive: true });
	writeFileSync(autodocsFile, `${mode}\n`);
}

/** Register the settings panel and direct commands for each toggle. */
export default function agentSettings(pi: ExtensionAPI) {
	pi.registerCommand("agent-settings", {
		description: "Configure autocommit, autodocs, and post-task review",
		handler: async (_args, ctx) => {
			if (ctx.mode !== "tui") {
				ctx.ui.notify("Use /autocommit, /autodocs, or /post-task-review outside the TUI.", "error");
				return;
			}

			const items = [
				...settings.map((setting) => ({
					id: setting.id,
					label: setting.label,
					description: setting.description,
					currentValue: readValue(setting),
					values: ["on", "off"],
				})),
				{
					id: "autodocs",
					label: autodocsLabel,
					description: autodocsDescription,
					currentValue: readAutodocsMode(),
					values: [...autodocsModes],
				},
			];
			const error = await ctx.ui.custom<string | undefined>((_tui, _theme, _keys, done) =>
				new SettingsList(
					items,
					items.length,
					getSettingsListTheme(),
					(id, value) => {
						if (id === "autodocs") {
							if (!isAutodocsMode(value)) return;
							try {
								writeAutodocsMode(value);
							} catch (error) {
								done(`Could not set ${autodocsLabel}: ${error}`);
							}
							return;
						}

						const setting = settings.find((item) => item.id === id);
						if (!setting || (value !== "on" && value !== "off")) return;

						try {
							writeValue(setting, value);
						} catch (error) {
							// The list already shows the new value; close it if saving failed.
							done(`Could not set ${setting.label}: ${error}`);
						}
					},
					() => done(undefined),
				),
			);
			if (error) ctx.ui.notify(error, "error");
		},
	});

	for (const setting of settings) {
		pi.registerCommand(setting.id, {
			description: `Toggle ${setting.label.toLowerCase()} or specify on, off, or status`,
			handler: async (args, ctx) => {
				const action = args.trim();
				if (action === "on" || action === "off") {
					writeValue(setting, action);
				} else if (action === "") {
					writeValue(setting, opposite(readValue(setting)));
				} else if (action !== "status") {
					ctx.ui.notify(`Usage: /${setting.id} [on|off|status]`, "error");
					return;
				}
				ctx.ui.notify(`${setting.label}: ${readValue(setting)}`, "info");
			},
		});
	}

	pi.registerCommand("autodocs", {
		description: `Show autodocs or set it to ${autodocsModes.join(", ")}`,
		handler: async (args, ctx) => {
			const action = args.trim();
			if (isAutodocsMode(action)) {
				writeAutodocsMode(action);
			} else if (action !== "" && action !== "status") {
				ctx.ui.notify(`Usage: /autodocs [${autodocsModes.join("|")}|status]`, "error");
				return;
			}
			ctx.ui.notify(`${autodocsLabel}: ${readAutodocsMode()}`, "info");
		},
	});
}
