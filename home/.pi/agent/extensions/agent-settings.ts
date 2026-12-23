/** Pi controls for the state files Claude Code's agent-settings mod also changes. */
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { type ExtensionAPI, getSettingsListTheme } from "@earendil-works/pi-coding-agent";
import { SettingsList } from "@earendil-works/pi-tui";

const settings = [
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

/**
 * A setting with modes rather than on/off, stored as one word in a file named
 * after its id instead of a marker. AGENTS.md defines what each mode allows.
 */
interface ModeSetting {
	id: string;
	label: string;
	description: string;
	modes: readonly string[];
	defaultMode: string;
}

const autocommit: ModeSetting = {
	id: "autocommit",
	label: "Autocommit",
	description: "off: never commit. commit: commit finished, checked work. push: also push it. Commits nothing now.",
	modes: ["off", "commit", "push"],
	defaultMode: "commit",
};
const autodocs: ModeSetting = {
	id: "autodocs",
	label: "Autodocs",
	description:
		"strict: no doc changes. isolated: own docs in .agent-docs/. fix: also correct wrong docs. full: no limits.",
	modes: ["strict", "isolated", "fix", "full"],
	defaultMode: "fix",
};
const modeSettings = [autocommit, autodocs] as const;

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

/** Read the saved mode, or the default when none is saved. Unknown text is returned as-is so it shows up. */
function readMode(setting: ModeSetting): string {
	const file = join(stateDir, setting.id);
	if (!existsSync(file)) return setting.defaultMode;
	return readFileSync(file, "utf8").trim();
}

/** Save a mode. */
function writeMode(setting: ModeSetting, mode: string): void {
	mkdirSync(stateDir, { recursive: true });
	writeFileSync(join(stateDir, setting.id), `${mode}\n`);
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

			const modeItem = (setting: ModeSetting) => ({
				id: setting.id,
				label: setting.label,
				description: setting.description,
				currentValue: readMode(setting),
				values: [...setting.modes],
			});
			const items = [
				modeItem(autocommit),
				...settings.map((setting) => ({
					id: setting.id,
					label: setting.label,
					description: setting.description,
					currentValue: readValue(setting),
					values: ["on", "off"],
				})),
				modeItem(autodocs),
			];
			const error = await ctx.ui.custom<string | undefined>((_tui, _theme, _keys, done) =>
				new SettingsList(
					items,
					items.length,
					getSettingsListTheme(),
					(id, value) => {
						const modeSetting = modeSettings.find((item) => item.id === id);
						if (modeSetting) {
							if (!modeSetting.modes.includes(value)) return;
							try {
								writeMode(modeSetting, value);
							} catch (error) {
								done(`Could not set ${modeSetting.label}: ${error}`);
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

	for (const setting of modeSettings) {
		pi.registerCommand(setting.id, {
			description: `Show ${setting.label.toLowerCase()} or set it to ${setting.modes.join(", ")}`,
			handler: async (args, ctx) => {
				const action = args.trim();
				if (setting.modes.includes(action)) {
					writeMode(setting, action);
				} else if (action !== "" && action !== "status") {
					ctx.ui.notify(`Usage: /${setting.id} [${setting.modes.join("|")}|status]`, "error");
					return;
				}
				ctx.ui.notify(`${setting.label}: ${readMode(setting)}`, "info");
			},
		});
	}
}
