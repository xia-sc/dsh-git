/**
 * @xia-sc/dsh-git — browser half (dsh.client bundle).
 *
 * Two seats, one shared store:
 *
 *   - `conversation.input.dock` → GitDockLine: a compact status PILL rendered
 *     LEFT-ALIGNED in the row band above the composer card (the textarea's
 *     top-left, no full-width banner): branch summary, or "not a git
 *     repository". Clicking it toggles the workbench panel. It follows the
 *     CURRENT session's workspace directory — clicking different sessions /
 *     workspaces in the sidebar re-binds it in real time.
 *   - `shell.overlay` → GitFloatingPanel: renders NOTHING while collapsed (no
 *     floating bubble that could cover the input box) and the full Git
 *     workbench when expanded, positioned above the composer card.
 *
 * All Git work happens on the host through `/dsh-git-rpc` (mounted by
 * lib/index.js); this bundle only renders and calls `ctx.connection.rpc`.
 * The bundle is hand-written against the client module table (seed words
 * only: `react`), so it ships without a build step.
 */
window.__ModuleLoader__.load({
	id: "@xia-sc/dsh-git",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		var React = require("react");

		var name = "dsh-git";
		/** Required client services (activation gating for the loader entry). */
		var inject = ["slots", "connection", "locale"];

		/** Locale namespace owned by this plugin. */
		var NS = "dshGit";

		var zh = {
			"panel.title": "Git",
			"panel.collapse": "收起",
			"refresh.aria": "刷新 Git 状态",
			"refresh.busy": "刷新中…",
			"branch.aria": "当前 Git 分支",
			"switch.aria": "切换分支",
			"switch.dirtyWarn": "有 {count} 个未提交文件（如 {paths}），切换分支可能被 git 拒绝，请先提交或暂存",
			"switch.force": "仍要切换",
			"branch.new": "新建分支",
			"branch.newTitle": "从某个分支创建新分支",
			"newBranch.placeholder": "新分支名…",
			"newBranch.base": "基于分支",
			"newBranch.create": "创建并切换",
			"newBranch.cancel": "取消",
			"newBranch.empty": "请输入新分支名",
			"group.local": "本地分支",
			"group.remote": "远程分支",
			"loading": "读取中…",
			"notRepo": "当前工作区不是 Git 仓库",
			"detached": "游离 HEAD",
			"dirty": "{count} 个未提交更改",
			"aheadBehind": "领先 {ahead} / 落后 {behind}",
			"action.fetch": "拉取更新",
			"action.pull": "拉取合并",
			"action.stage": "暂存全部",
			"action.generate": "AI 生成",
			"action.commit": "提交",
			"action.push": "推送",
			"action.commitPush": "提交并推送",
			"action.amend": "修改提交",
			"action.stash": "储藏",
			"action.stashPop": "恢复",
			"action.discard": "丢弃",
			"generate.mode.staged": "已暂存",
			"generate.mode.unstaged": "未暂存",
			"generate.mode.all": "全部",
			"generate.mode.title": "AI 生成的依据",
			"generate.noChanges": "没有可用的改动",
			"generate.done": "已生成提交信息",
			"generate.noStaged": "没有已暂存的改动，请先点「暂存全部」，或把生成依据改为「未暂存」「全部」",
			"generate.noProvider": "尚未配置模型，请先在 设置 > 模型 中添加",
			"generate.noModel": "该提供方没有可用模型",
			"generate.empty": "模型没有返回提交信息",
			"generate.truncated": "模型还没写出提交信息就用完了 token 上限（思考模型会先花掉这份预算），再点一次通常即可",
			"generate.cancelled": "生成已取消",
			"generate.failed": "生成失败",
			"generate.failedDetail": "生成失败：{message}",
			"generate.failedRoute": "生成失败：{message}（模型路由 {provider} / {model}）",
			// The host may run without the optional `llm` service: drafting is
			// disabled with this reason instead of the whole plugin row failing.
			"generate.unavailable": "宿主未提供 llm 服务，AI 起草不可用",
			// Settings popover (the header's ⚙). The commit-message language is a
			// forced output rule, not a hint: the host turns it into an explicit
			// override in the system prompt.
			"settings.aria": "Git 设置",
			"settings.title": "设置",
			"settings.close": "关闭",
			"settings.language": "提交信息语言",
			"settings.language.auto": "自动（跟随仓库）",
			"settings.language.zh-CN": "简体中文",
			"settings.language.zh-TW": "繁體中文",
			"settings.language.en": "English",
			"settings.language.ja": "日本語",
			"settings.language.ko": "한국어",
			"settings.language.fr": "Français",
			"settings.language.de": "Deutsch",
			"settings.language.es": "Español",
			"settings.language.ru": "Русский",
			"settings.language.custom": "自定义…",
			"settings.language.customPlaceholder": "例如：Esperanto",
			"settings.language.hint": "「AI 生成」只用所选语言写提交信息，不受代码注释与历史提交影响；「自动」跟随仓库。",
			"settings.autoRefresh": "自动刷新",
			"settings.autoRefresh.on": "开",
			"settings.autoRefresh.off": "关",
			"settings.autoRefresh.hint": "面板打开时每 4 秒读取一次仓库状态，收起后每 15 秒；页面切到后台时暂停。只读，不会自动 fetch / pull / 提交。",
			"commit.placeholder": "提交信息（可多行，Ctrl+Enter 提交）…",
			"commit.empty": "请输入提交信息",
			"changes.title": "变更",
			"changes.none": "工作区干净",
			// Section footer: the list previews its first N rows and this says how
			// many more there are, instead of a bare "▾ 13".
			"section.more": "显示全部 {count} 项",
			"section.less": "只看前几项",
			"diff.title": "差异",
			"diff.open": "查看差异",
			"diff.close": "关闭差异",
			"diff.resize": "拖动面板右边缘调整差异宽度（双击复位）",
			"diff.resizeHeight": "拖动面板底边调整差异高度（双击复位）",
			"diff.scope.worktree": "未暂存",
			"diff.scope.index": "已暂存",
			"diff.scope.title": "对比哪一侧",
			"diff.empty": "这一侧没有改动",
			"diff.emptyHint": "点「{other}」看另一侧",
			"diff.untracked": "未跟踪文件：与空文件对比",
			"diff.binary": "二进制文件，没有可显示的文本差异",
			// An untracked directory expands into many files: the blob(s) are
			// hidden by name, so the text hunks of their neighbours stay visible.
			"diff.binaryHidden": "已隐藏 {count} 个二进制文件：{paths}",
			"diff.truncated": "差异过大，只显示了开头一段",
			"diff.skipped": "另有 {count} 个未跟踪文件未展开",
			"diff.showMore": "再显示 {count} 行",
			"diff.wrap": "自动换行",
			"diff.copy": "复制差异",
			"diff.copied": "已复制",
			"diff.refresh": "重新读取差异",
			"diff.loading": "读取差异中…",
			"diff.failed": "读取差异失败",
			"log.title": "最近提交",
			"log.none": "暂无提交",
			"busy.fetch": "拉取中…",
			"busy.pull": "拉取合并中…",
			"busy.stage": "暂存中…",
			"busy.generate": "生成中…",
			"busy.commit": "提交中…",
			"busy.push": "推送中…",
			"busy.commitPush": "提交并推送中…",
			"busy.checkout": "切换中…",
			"busy.createBranch": "创建分支中…",
			"busy.amend": "修改提交中…",
			"busy.stash": "储藏中…",
			"busy.stashPop": "恢复中…",
			"busy.discard": "丢弃中…",
			"output.ok": "操作成功",
			"output.failed": "操作失败",
			"output.detail": "详情",
			"output.detailHide": "收起",
			"output.fetch": "已拉取更新",
			"output.pull": "已拉取合并",
			"output.push": "已推送",
			"output.commitPush": "已提交并推送",
			"output.commitPushCommittedNotPushed": "已提交，但推送失败",
			"output.stage": "已暂存全部",
			"output.commit": "已提交",
			"output.checkout": "已切换到 {branch}",
			"checkout.conflict": "本地分支 {local} 跟踪的是 {tracks}，无法再切换到 {branch}（git 不允许两个同名分支）。HEAD 未改动，请点「新建分支」以 {branch} 为起点另建一个分支",
			"checkout.conflictNoTrack": "本地已有同名分支 {local}，无法切换到 {branch}（git 不允许两个同名分支）。HEAD 未改动，请点「新建分支」以 {branch} 为起点另建一个分支",
			"output.createBranch": "已创建并切换到 {branch}",
			"output.generate": "已生成提交信息",
			"output.amend": "已修改上次提交（已推送过的分支需要 force push）",
			"output.stash": "已储藏",
			"output.stashPop": "已恢复储藏",
			"output.discard": "已丢弃改动",
			"stash.title": "储藏",
			"stash.empty": "没有储藏",
			"stash.push": "＋ 储藏",
			"stash.pushTitle": "储藏已跟踪的改动；未跟踪文件不会进入储藏",
			"stash.pop": "恢复",
			"stash.popTitle": "恢复这条储藏并从列表删除",
			"stash.defaultMessage": "WIP on {branch}",
			"stash.conflict": "恢复储藏时发生冲突：储藏仍保留，冲突已留在工作区",
			"stash.blocked": "工作区有改动会被覆盖，储藏未恢复（先提交或储藏当前改动）",
			"discard.confirm": "丢弃 {path} 的改动？此操作不可撤销。",
			"discard.confirmUntracked": "删除未跟踪的 {path}？此操作不可撤销。",
			"discard.apply": "丢弃",
			"discard.cancel": "取消",
			"discard.aria": "丢弃这个文件的改动",
			"discard.conflictHint": "冲突文件需要在终端里解决",
			"amend.toggle": "修改上次提交",
			"amend.hint": "复用上次提交信息，可编辑后再提交；已推送过的分支改写历史后需要 force push。",
			"amend.load": "读取上次提交信息",
			"amend.noCommit": "还没有提交可以修改",
			"amend.conflict": "修改提交时不能用「提交并推送」",
			"amend.pushedWarn": "上次提交已经在远程 {refs} 上。修改它之后，推送必须 force push，多数仓库会拒绝。仍要修改吗？",
			"amend.pushedUnknown": "某个远程分支",
			"amend.pushedOk": "仍然修改",
			"amend.pushedCancel": "取消",
			"dock.aria": "打开 Git 面板",
			"status.modified": "修改",
			"status.added": "新增",
			"status.deleted": "删除",
			"status.renamed": "重命名",
			"status.copied": "复制",
			"status.untracked": "未跟踪",
			"status.conflict": "冲突",
			"status.type-changed": "类型变更",
			"status.changed": "变更"
		};

		var en = {
			"panel.title": "Git",
			"panel.collapse": "Collapse",
			"refresh.aria": "Refresh Git status",
			"refresh.busy": "Refreshing…",
			"branch.aria": "Current git branch",
			"switch.aria": "Switch branch",
			"switch.dirtyWarn": "{count} uncommitted file(s) (e.g. {paths}) may block the switch — commit or stash first",
			"switch.force": "Switch anyway",
			"branch.new": "New branch",
			"branch.newTitle": "Create a new branch from a branch",
			"newBranch.placeholder": "New branch name…",
			"newBranch.base": "Base branch",
			"newBranch.create": "Create & switch",
			"newBranch.cancel": "Cancel",
			"newBranch.empty": "Enter a new branch name",
			"group.local": "Local",
			"group.remote": "Remote",
			"loading": "Loading…",
			"notRepo": "This workspace is not a git repository",
			"detached": "detached HEAD",
			"dirty": "{count} uncommitted change(s)",
			"aheadBehind": "{ahead} ahead / {behind} behind",
			"action.fetch": "Fetch",
			"action.pull": "Pull",
			"action.stage": "Stage all",
			"action.generate": "AI draft",
			"action.commit": "Commit",
			"action.push": "Push",
			"action.commitPush": "Commit & push",
			"action.amend": "Amend",
			"action.stash": "Stash",
			"action.stashPop": "Restore",
			"action.discard": "Discard",
			"generate.mode.staged": "Staged",
			"generate.mode.unstaged": "Unstaged",
			"generate.mode.all": "Everything",
			"generate.mode.title": "What the draft is based on",
			"generate.noChanges": "No changes to draft from",
			"generate.done": "Draft ready",
			"generate.noStaged": "Nothing is staged yet — use Stage all first, or switch the basis to Unstaged / Everything",
			"generate.noProvider": "No model is configured — add one in Settings > Models",
			"generate.noModel": "That provider advertises no model",
			"generate.empty": "The model returned no commit message",
			"generate.truncated": "The model hit its token cap before writing anything (a reasoning model spends that budget thinking first) — trying again usually works",
			"generate.cancelled": "Draft cancelled",
			"generate.failed": "Draft failed",
			"generate.failedDetail": "Draft failed: {message}",
			"generate.failedRoute": "Draft failed: {message} (route {provider} / {model})",
			"generate.unavailable": "AI drafting is unavailable — the host provides no llm service",
			// Settings popover (the header's ⚙). The commit-message language is a
			// forced output rule, not a hint: the host turns it into an explicit
			// override in the system prompt.
			"settings.aria": "Git settings",
			"settings.title": "Settings",
			"settings.close": "Close",
			"settings.language": "Commit message language",
			"settings.language.auto": "Auto (follow the repository)",
			"settings.language.zh-CN": "简体中文",
			"settings.language.zh-TW": "繁體中文",
			"settings.language.en": "English",
			"settings.language.ja": "日本語",
			"settings.language.ko": "한국어",
			"settings.language.fr": "Français",
			"settings.language.de": "Deutsch",
			"settings.language.es": "Español",
			"settings.language.ru": "Русский",
			"settings.language.custom": "Custom…",
			"settings.language.customPlaceholder": "e.g. Esperanto",
			"settings.language.hint": "The AI draft is written in the chosen language only, whatever the comments and past commits use; Auto follows the repository.",
			"settings.autoRefresh": "Auto refresh",
			"settings.autoRefresh.on": "On",
			"settings.autoRefresh.off": "Off",
			"settings.autoRefresh.hint": "Reads the repository every 4 s while the panel is open and every 15 s when collapsed; paused while the page is hidden. Read-only: it never fetches, pulls, or commits.",
			"commit.placeholder": "Commit message (multi-line allowed, Ctrl+Enter commits)…",
			"commit.empty": "Enter a commit message",
			"changes.title": "Changes",
			"changes.none": "Working tree clean",
			"section.more": "Show all {count}",
			"section.less": "Show fewer",
			"diff.title": "Diff",
			"diff.open": "View diff",
			"diff.close": "Close diff",
			"diff.resize": "Drag the panel's right edge to resize the diff (double-click resets)",
			"diff.resizeHeight": "Drag the panel's bottom edge to resize the diff (double-click resets)",
			"diff.scope.worktree": "Unstaged",
			"diff.scope.index": "Staged",
			"diff.scope.title": "Which side to compare",
			"diff.empty": "Nothing changed on this side",
			"diff.emptyHint": "Pick “{other}” to see the other side",
			"diff.untracked": "Untracked file: compared against the empty blob",
			"diff.binary": "Binary file — there is no text diff to show",
			"diff.binaryHidden": "{count} binary file(s) hidden: {paths}",
			"diff.truncated": "Diff too large — only the beginning is shown",
			"diff.skipped": "{count} more untracked file(s) were not expanded",
			"diff.showMore": "Show {count} more lines",
			"diff.wrap": "Wrap lines",
			"diff.copy": "Copy diff",
			"diff.copied": "Copied",
			"diff.refresh": "Reload the diff",
			"diff.loading": "Loading the diff…",
			"diff.failed": "Could not read the diff",
			"log.title": "Recent commits",
			"log.none": "No commits yet",
			"busy.fetch": "Fetching…",
			"busy.pull": "Pulling…",
			"busy.stage": "Staging…",
			"busy.generate": "Drafting…",
			"busy.commit": "Committing…",
			"busy.push": "Pushing…",
			"busy.commitPush": "Committing & pushing…",
			"busy.checkout": "Switching…",
			"busy.createBranch": "Creating branch…",
			"busy.amend": "Amending…",
			"busy.stash": "Stashing…",
			"busy.stashPop": "Restoring…",
			"busy.discard": "Discarding…",
			"output.ok": "Operation succeeded",
			"output.failed": "Operation failed",
			"output.detail": "Details",
			"output.detailHide": "Hide",
			"output.fetch": "Fetched",
			"output.pull": "Pulled",
			"output.push": "Pushed",
			"output.commitPush": "Committed and pushed",
			"output.commitPushCommittedNotPushed": "Committed, but push failed",
			"output.stage": "Staged everything",
			"output.commit": "Committed",
			"output.checkout": "Switched to {branch}",
			"checkout.conflict": "Local branch {local} tracks {tracks}, so {branch} cannot be checked out (git forbids two branches with one name). HEAD is unchanged — use “New branch” to start one from {branch}",
			"checkout.conflictNoTrack": "A local branch named {local} already exists, so {branch} cannot be checked out (git forbids two branches with one name). HEAD is unchanged — use “New branch” to start one from {branch}",
			"output.createBranch": "Created and switched to {branch}",
			"output.generate": "Draft ready",
			"output.amend": "Amended the last commit (a pushed branch needs a force push)",
			"output.stash": "Stashed",
			"output.stashPop": "Stash restored",
			"output.discard": "Changes discarded",
			"stash.title": "Stashes",
			"stash.empty": "No stashes",
			"stash.push": "＋ Stash",
			"stash.pushTitle": "Stash tracked changes; untracked files are not included",
			"stash.pop": "Restore",
			"stash.popTitle": "Restore this stash and drop the entry",
			"stash.defaultMessage": "WIP on {branch}",
			"stash.conflict": "Restoring the stash hit a conflict: the stash entry is kept and the conflict is in your working tree",
			"stash.blocked": "Uncommitted changes would be overwritten, so the stash was not restored (commit or stash them first)",
			"discard.confirm": "Discard the changes in {path}? This cannot be undone.",
			"discard.confirmUntracked": "Delete the untracked path {path}? This cannot be undone.",
			"discard.apply": "Discard",
			"discard.cancel": "Cancel",
			"discard.aria": "Discard this file's changes",
			"discard.conflictHint": "A conflicted file must be resolved in a terminal",
			"amend.toggle": "Amend last commit",
			"amend.hint": "Reuses the previous message, editable before submitting; a branch that was already pushed needs a force push afterwards.",
			"amend.load": "Load the last message",
			"amend.noCommit": "There is no commit to amend yet",
			"amend.conflict": "“Commit & push” is unavailable while amending",
			"amend.pushedWarn": "The last commit is already on {refs}. Amending it needs a force push, and most remotes reject that. Amend anyway?",
			"amend.pushedUnknown": "a remote branch",
			"amend.pushedOk": "Amend anyway",
			"amend.pushedCancel": "Cancel",
			"dock.aria": "Open Git panel",
			"status.modified": "modified",
			"status.added": "added",
			"status.deleted": "deleted",
			"status.renamed": "renamed",
			"status.copied": "copied",
			"status.untracked": "untracked",
			"status.conflict": "conflict",
			"status.type-changed": "type changed",
			"status.changed": "changed"
		};

		/**
		 * Commit-message languages the settings panel offers: first the `auto`
		 * entry (the historical "follow the repository" behaviour), then the
		 * presets.
		 *
		 * `directive` is the language NAME handed to the host, which turns it
		 * into an explicit override in the system prompt. The panel owns this
		 * mapping so the host needs no language table of its own and a custom
		 * entry can send any name at all. The names are bilingual on purpose:
		 * the model reads them unambiguously whichever UI locale is active.
		 */
		var LANGUAGE_PRESETS = [
			{ id: "auto", directive: undefined },
			{ id: "zh-CN", directive: "Simplified Chinese (简体中文)" },
			{ id: "zh-TW", directive: "Traditional Chinese (繁體中文)" },
			{ id: "en", directive: "English" },
			{ id: "ja", directive: "Japanese (日本語)" },
			{ id: "ko", directive: "Korean (한국어)" },
			{ id: "fr", directive: "French (français)" },
			{ id: "de", directive: "German (Deutsch)" },
			{ id: "es", directive: "Spanish (español)" },
			{ id: "ru", directive: "Russian (русский)" }
		];
		/** The custom entry: not a preset, its directive is the user's own text. */
		var LANGUAGE_CUSTOM_ID = "custom";
		/** Every id the select can carry, `custom` included. */
		var LANGUAGE_IDS = LANGUAGE_PRESETS.map(function (preset) { return preset.id; }).concat([LANGUAGE_CUSTOM_ID]);
		/**
		 * Where the setting lives. Global by design: it is a user preference about
		 * how the panel writes, not state of any one repository.
		 */
		var LANGUAGE_STORAGE_KEY = "dsh-git.commitLanguage";

		/**
		 * The page's `localStorage`, or null when there is none.
		 *
		 * Reached through `window`, never as a bare `localStorage`: a test or
		 * server-side render has no storage (Node >= 22 even ships an experimental
		 * global that logs a warning and then throws), and a browser can refuse it
		 * outright (private mode, blocked site storage). None of that is an error
		 * here — the setting falls back to `auto`.
		 */
		function pageStorage() {
			try {
				if (typeof window === "undefined" || window === null) return null;
				var store = window.localStorage;
				return store === undefined || store === null ? null : store;
			} catch (error) {
				return null;
			}
		}

		/**
		 * Read the persisted language setting.
		 * @returns `{ id, text }`, or null when nothing is stored/readable.
		 */
		function readStoredLanguage() {
			try {
				var store = pageStorage();
				if (store === null) return null;
				var raw = store.getItem(LANGUAGE_STORAGE_KEY);
				if (raw === null || raw === "") return null;
				var parsed = JSON.parse(raw);
				if (parsed === null || typeof parsed !== "object") return null;
				return {
					id: typeof parsed.id === "string" ? parsed.id : "auto",
					text: typeof parsed.text === "string" ? parsed.text : ""
				};
			} catch (error) {
				return null;
			}
		}

		/** Persist the language setting, ignoring a storage that refuses to write. */
		function writeStoredLanguage(id, text) {
			try {
				var store = pageStorage();
				if (store === null) return;
				store.setItem(LANGUAGE_STORAGE_KEY, JSON.stringify({ id: id, text: text }));
			} catch (error) {
				// Quota or private mode: the choice still holds for this page.
			}
		}

		// ── auto refresh ──────────────────────────────────────────────────────
		// The panel used to read the repository only on demand (the ↻ button, a
		// completed action, a session switch), so a file changed in an editor or
		// a commit made in a terminal stayed invisible. A lightweight poll fixes
		// that without a host change: the browser half already owns every read,
		// and a periodic `status` call is all it takes.
		//
		// Two speeds: the expanded workbench is what the user is looking at, so
		// it gets a short interval; the collapsed pill only carries branch/dirty
		// counters and can afford a slow one. Polling stops entirely while the
		// page is hidden (a background tab must not run `git status` forever) and
		// backs off exponentially when the host is unreachable (a dsh restart
		// makes the route answer 405 for a while — the panel must not hammer it).
		var AUTO_REFRESH_PANEL_MS = 4000;
		var AUTO_REFRESH_IDLE_MS = 15000;
		var AUTO_REFRESH_MAX_MS = 60000;
		/** How often the poll also re-reads the (comparatively expensive) lists. */
		var AUTO_REFRESH_LIST_EVERY = 10;
		/**
		 * Where the switch lives. A user preference like the draft language, not
		 * state of one repository: `"0"` disables polling everywhere, anything
		 * else (including a missing value) keeps it on.
		 */
		var AUTO_REFRESH_STORAGE_KEY = "dsh-git.autoRefresh";

		/** Read the persisted auto-refresh switch; defaults to ON. */
		function readStoredAutoRefresh() {
			try {
				var store = pageStorage();
				if (store === null) return true;
				return store.getItem(AUTO_REFRESH_STORAGE_KEY) !== "0";
			} catch (error) {
				return true;
			}
		}

		/** Persist the auto-refresh switch, ignoring a refusing storage. */
		function writeStoredAutoRefresh(enabled) {
			try {
				var store = pageStorage();
				if (store === null) return;
				store.setItem(AUTO_REFRESH_STORAGE_KEY, enabled === true ? "1" : "0");
			} catch (error) {
				// Quota or private mode: the choice still holds for this page.
			}
		}

		/**
		 * Whether diff lines wrap. A reading preference like auto-refresh: it
		 * belongs to the user, not to one file or one repository, so it survives
		 * switching files and reloading the page. Off when nothing is stored.
		 */
		var DIFF_WRAP_STORAGE_KEY = "dsh-git.diffWrap";

		/** Read the persisted wrap switch; defaults to OFF (long lines scroll). */
		function readStoredDiffWrap() {
			try {
				var store = pageStorage();
				if (store === null) return false;
				return store.getItem(DIFF_WRAP_STORAGE_KEY) === "1";
			} catch (error) {
				return false;
			}
		}

		/** Persist the wrap switch, ignoring a refusing storage. */
		function writeStoredDiffWrap(enabled) {
			try {
				var store = pageStorage();
				if (store === null) return;
				store.setItem(DIFF_WRAP_STORAGE_KEY, enabled === true ? "1" : "0");
			} catch (error) {
				// Quota or private mode: the choice still holds for this page.
			}
		}

		/** React.createElement shorthand. */
		function h(type, props) {
			var children = Array.prototype.slice.call(arguments, 2);
			return React.createElement.apply(React, [type, props].concat(children));
		}

		/** Compact inline styles tuned to the shell overlay / composer dock. */
		var S = {
			panel: {
				position: "fixed",
				// Sit above the composer card so the expanded panel never covers
				// the input box. 168px is a measurement of the composer stack
				// (card + tool row + the dock band), not a published contract:
				// ui-conversation keeps that geometry in its own module CSS
				// (`--dsh-composer-stack-gap` etc.). If the composer grows or
				// shrinks, re-measure here and in DIFF_PANEL_HEIGHT below — the
				// panel is anchored by `bottom`, so both move together.
				bottom: 168,
				left: "50%",
				transform: "translateX(-50%)",
				zIndex: 30,
				// border-box so `width` below is the OUTER width: the two-pane math
				// (workbench + splitter + diff) and the viewport clamp both count
				// real pixels, and a content-box width silently added the border on
				// top of them.
				boxSizing: "border-box",
				width: 400,
				maxWidth: "calc(100vw - 24px)",
				maxHeight: "60vh",
				display: "flex",
				flexDirection: "column",
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 12,
				background: "var(--dsw-alias-bg-base, #1e1e1e)",
				boxShadow: "var(--dsw-shadow-lv2, 0 8px 32px rgba(0,0,0,0.45))",
				overflow: "hidden",
				pointerEvents: "auto",
				// Electron app-regions are geometry, not stacking: inside the
				// window's drag row this panel would swallow every pointer event
				// even painted above it. Claim no-drag so a stray overlap stays
				// usable; clampDragPos keeps it out of that row in the first place.
				WebkitAppRegion: "no-drag"
			},
			header: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "8px 10px",
				borderBottom: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22))",
				flex: "none",
				cursor: "move",
				userSelect: "none",
				touchAction: "none",
				// Painted above the right-edge resize handle, which spans the panel's
				// full height: the header's drag gesture and its buttons own that band.
				position: "relative",
				zIndex: 1
			},
			title: {
				fontSize: 13,
				fontWeight: 600,
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				flex: "none",
				whiteSpace: "nowrap"
			},
			// The workspace path takes the header's slack: it is the one field whose
			// truncation must never move the buttons beside it.
			cwdPath: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
				fontSize: 11,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				textAlign: "right"
			},
			// Square ghost icon button: the panel's own chrome (refresh / collapse).
			iconButton: {
				flex: "none",
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				width: 24,
				height: 24,
				padding: 0,
				border: "1px solid transparent",
				borderRadius: 6,
				background: "transparent",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				font: "inherit",
				fontSize: 13,
				lineHeight: "20px",
				boxSizing: "border-box",
				cursor: "pointer"
			},
			// The same ghost button while its popover is open: an accent fill, not a
			// second button shape, so the header keeps one visual language.
			iconButtonActive: {
				background: "color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 16%, transparent)",
				border: "1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 45%, transparent)",
				color: "var(--dsw-alias-state-business-primary, #4d6bfe)"
			},
			body: {
				flex: "1",
				minHeight: 0,
				padding: "10px 12px 12px",
				overflowY: "auto"
			},
			// Covers the whole panel — header included — while the popover is open, so
			// a click on anything else inside the panel closes the settings. Kept
			// `absolute` on purpose: the panel rides `transform: translateX(-50%)`
			// while centered, and a transformed ancestor both re-parents a `fixed`
			// child and clips it to the panel's `overflow: hidden` anyway.
			settingsBackdrop: {
				position: "absolute",
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				zIndex: 2,
				background: "transparent"
			},
			// Anchored under the header's right edge, inside the panel's own fixed
			// box. Absolute (not fixed) so it moves with the panel when dragged.
			settingsPopover: {
				position: "absolute",
				top: 42,
				right: 8,
				zIndex: 3,
				width: 236,
				// Never taller than the panel that holds it (the short-window case),
				// in which case the popover scrolls instead of being clipped.
				maxHeight: "calc(100% - 52px)",
				overflowY: "auto",
				display: "flex",
				flexDirection: "column",
				gap: 8,
				padding: 10,
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 10,
				background: "var(--dsw-alias-bg-base, #1e1e1e)",
				boxShadow: "var(--dsw-shadow-lv2, 0 8px 32px rgba(0,0,0,0.45))",
				boxSizing: "border-box",
				cursor: "default",
				textAlign: "left"
			},
			settingsHead: {
				display: "flex",
				alignItems: "center",
				gap: 8
			},
			settingsTitle: {
				flex: "1",
				minWidth: 0,
				fontSize: 12,
				fontWeight: 600,
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			settingsRow: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				minWidth: 0
			},
			settingsLabel: {
				flex: "none",
				fontSize: 12,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			settingsHint: {
				fontSize: 11,
				lineHeight: "16px",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			row: {
				display: "flex",
				alignItems: "center",
				gap: 6,
				margin: "6px 0"
			},
			// One action row inside a card: the gap is owned by the card, not the row.
			rowTight: {
				display: "flex",
				alignItems: "center",
				gap: 6,
				minWidth: 0
			},
			// Equal-width action buttons: a row of auto-width labels was the messy
			// part of the old layout — every group now shares the row evenly.
			grow: {
				flex: "1 1 0",
				minWidth: 0,
				padding: "0 6px",
				textAlign: "center"
			},
			// Card grouping the whole commit flow (stage → draft → message → commit).
			card: {
				margin: "6px 0",
				padding: 8,
				display: "flex",
				flexDirection: "column",
				gap: 6,
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22))",
				borderRadius: 8,
				background: "var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))",
				minWidth: 0
			},
			warn: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				margin: "6px 0",
				padding: "6px 8px",
				borderRadius: 8,
				background: "color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f0a020) 14%, transparent)",
				border: "1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f0a020) 40%, transparent)",
				color: "var(--dsw-alias-state-warn-primary, #f0a020)",
				fontSize: 12,
				lineHeight: "16px"
			},
			// The branch chip — only for the detached-HEAD notice, so it carries the
			// warning colour rather than the accent.
			chip: {
				flex: "none",
				maxWidth: "62%",
				padding: "0 8px",
				borderRadius: 6,
				background: "color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f0a020) 16%, transparent)",
				color: "var(--dsw-alias-state-warn-primary, #f0a020)",
				fontWeight: 600,
				fontSize: 12,
				lineHeight: "20px",
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			dirty: {
				flex: "none",
				color: "var(--dsw-alias-state-warn-primary, #f0a020)",
				fontWeight: 600,
				fontSize: 12
			},
			meta: {
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				fontSize: 11
			},
			button: {
				background: "color-mix(in srgb, var(--dsw-alias-label-primary, #e5e7eb) 8%, transparent)",
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 7,
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 12,
				lineHeight: "24px",
				height: 26,
				padding: "0 10px",
				boxSizing: "border-box",
				cursor: "pointer",
				flex: "none",
				whiteSpace: "nowrap",
				overflow: "hidden",
				textOverflow: "ellipsis"
			},
			buttonPrimary: {
				// The harness's own primary button: the label token IS the fill, with
				// `label-primary-foreground` as the text on top. It reads near-black on
				// light and near-white on dark (an inverted contrast button).
				// `--dsw-alias-brand-primary` is that same contrast colour, NOT an
				// accent — pairing it with `#fff` text made 推送 a white block with
				// invisible text in the dark theme, and 提交 an empty grey box.
				background: "var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary, #e5e7eb))",
				border: "1px solid transparent",
				borderRadius: 7,
				color: "var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base, #1e1e1e))",
				font: "inherit",
				fontSize: 12,
				fontWeight: 600,
				lineHeight: "24px",
				height: 26,
				padding: "0 10px",
				boxSizing: "border-box",
				cursor: "pointer",
				flex: "none",
				whiteSpace: "nowrap",
				overflow: "hidden",
				textOverflow: "ellipsis"
			},
			buttonDisabled: {
				opacity: 0.4,
				cursor: "default"
			},
			select: {
				// colorScheme makes the NATIVE dropdown listbox follow the page
				// theme (dark list on dark pages) instead of the OS default
				// white; option/optgroup styles above reinforce it.
				colorScheme: "light dark",
				background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.1))",
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 7,
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 12,
				lineHeight: "24px",
				height: 26,
				padding: "0 6px",
				boxSizing: "border-box",
				maxWidth: 220,
				cursor: "pointer",
				flex: "1",
				minWidth: 0,
				outline: "none"
			},
			input: {
				background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.1))",
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 7,
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 12,
				lineHeight: "24px",
				height: 26,
				padding: "0 8px",
				boxSizing: "border-box",
				flex: "1",
				minWidth: 0,
				outline: "none"
			},
			// The commit message is a real multi-line field: an <input type=text>
			// silently strips every line feed, so a drafted subject+body would lose
			// its body before the request was ever sent.
			textarea: {
				background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.1))",
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.3))",
				borderRadius: 7,
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 12,
				lineHeight: "17px",
				padding: "4px 8px",
				minHeight: 46,
				flex: "1",
				minWidth: 0,
				boxSizing: "border-box",
				outline: "none",
				resize: "vertical",
				overflowY: "auto"
			},
			// ── list sections (changes / recent commits) ─────────────────────
			// A section is a card: a full-width header toggle (chevron + label +
			// count) and its rows. Collapsing hides the rows outright — the old
			// header doubled as "show more" for a preview, so its chevron pointed
			// the wrong way for a list that was already on screen.
			section: {
				marginTop: 8,
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22))",
				borderRadius: 8,
				background: "var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))",
				overflow: "hidden"
			},
			sectionHeader: {
				display: "flex",
				alignItems: "center",
				gap: 6,
				width: "100%",
				padding: "6px 8px",
				background: "transparent",
				border: "none",
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 12,
				fontWeight: 600,
				lineHeight: "18px",
				boxSizing: "border-box",
				cursor: "pointer",
				textAlign: "left"
			},
			sectionChevron: {
				flex: "none",
				width: 10,
				fontSize: 10,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			sectionLabel: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			sectionCount: {
				flex: "none",
				padding: "0 6px",
				borderRadius: 999,
				background: "color-mix(in srgb, var(--dsw-alias-label-primary, #e5e7eb) 10%, transparent)",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				fontSize: 11,
				fontWeight: 500,
				lineHeight: "16px"
			},
			sectionBody: {
				padding: "0 4px 4px"
			},
			sectionEmpty: {
				padding: "2px 6px 6px",
				fontSize: 12,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			sectionMore: {
				display: "block",
				width: "100%",
				padding: "2px 0 4px",
				background: "transparent",
				border: "none",
				color: "var(--dsw-alias-link, #4f8cff)",
				font: "inherit",
				fontSize: 11,
				cursor: "pointer",
				textAlign: "center"
			},
			// A section's title row can carry actions (the stash card's "stash"
			// button) beside the collapse toggle. The toggle keeps its own hook and
			// aria; only the box around it is new.
			sectionHeadRow: {
				display: "flex",
				alignItems: "center",
				gap: 6,
				minWidth: 0
			},
			sectionHeaderInRow: {
				flex: "1 1 0",
				width: "auto",
				minWidth: 0
			},
			sectionActions: {
				display: "flex",
				alignItems: "center",
				gap: 4,
				flex: "none",
				paddingRight: 4
			},
			stashRow: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "3px 6px",
				minWidth: 0,
				fontSize: 12,
				lineHeight: "18px"
			},
			stashRef: {
				flex: "none",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				fontSize: 11,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			stashSubject: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			stashPop: {
				flex: "none",
				height: 20,
				lineHeight: "18px",
				padding: "0 6px",
				fontSize: 11
			},
			// The per-row discard control: small enough to sit in the path row
			// without pushing the status chip around, and dim enough that it never
			// reads as the row's primary action (the row opens the diff).
			changeDiscard: {
				flex: "none",
				width: 20,
				height: 20,
				padding: 0,
				border: "1px solid transparent",
				borderRadius: 4,
				background: "transparent",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				font: "inherit",
				fontSize: 11,
				lineHeight: "18px",
				cursor: "pointer",
				opacity: 0.7
			},
			amendRow: {
				display: "flex",
				alignItems: "center",
				flexWrap: "wrap",
				gap: 8,
				minWidth: 0
			},
			// Amend is a rare mode switch, and it used to be a full-width button
			// directly under "stage all" — same shape, same row, one misclick from
			// staging everything. It now folds into a quiet line under the commit
			// button: no border, secondary label color, 11px, left-aligned. The
			// fold opens itself while the mode is on (see amendView).
			amendFoldToggle: {
				flex: "none",
				alignSelf: "flex-start",
				padding: "2px 6px",
				border: "1px solid transparent",
				borderRadius: 4,
				background: "transparent",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				font: "inherit",
				fontSize: 11,
				lineHeight: "16px",
				textAlign: "left",
				cursor: "pointer",
				opacity: 0.8
			},
			// The amend toggle while on: the business-accent tint the panel uses
			// for "this mode is active" (never `brand-primary`, see AGENTS.md).
			// `border` is restated in full instead of overriding `borderColor`:
			// mixing the shorthand with one of its longhands is what made React
			// log "Removing borderColor border" on every toggle.
			amendToggleOn: {
				background: "color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 16%, transparent)",
				border: "1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 45%, transparent)",
				color: "var(--dsw-alias-state-business-primary, #4d6bfe)"
			},
			amendHint: {
				flex: "1",
				minWidth: 0,
				fontSize: 11,
				lineHeight: "16px",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			// The pre-amend warning: HEAD already exists on a remote, so the next
			// push would need a force push (which this plugin never does). Danger
			// tint, same family as the discard confirmation strip.
			amendWarning: {
				flexBasis: "100%",
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				gap: 8,
				marginTop: 6,
				padding: "6px 8px",
				borderRadius: 6,
				border: "1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 40%, transparent)",
				background: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent)"
			},
			amendWarnText: {
				flex: "1 1 100%",
				minWidth: 0,
				fontSize: 11,
				lineHeight: "16px",
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			changeRow: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontSize: 12,
				lineHeight: "18px",
				padding: "3px 6px",
				borderRadius: 6,
				minWidth: 0,
				cursor: "pointer"
			},
			changePath: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			// Per-status chip; `color-mix(currentColor)` gives every status the same
			// tint shape from whichever state colour it carries.
			changeTag: {
				flex: "none",
				padding: "0 6px",
				borderRadius: 4,
				fontSize: 11,
				lineHeight: "16px",
				background: "color-mix(in srgb, currentColor 15%, transparent)"
			},
			// A change row is the diff viewer's navigation: it has to read as a
			// control, and to show which file the right-hand pane is showing.
			changeRowActive: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontSize: 12,
				lineHeight: "18px",
				padding: "3px 6px",
				borderRadius: 6,
				minWidth: 0,
				cursor: "pointer",
				background: "color-mix(in srgb, var(--dsw-alias-state-business-primary, #4f8cff) 15%, transparent)"
			},
			// ── two-pane (changes + diff) layout ────────────────────────────
			// `bodySplit` replaces `body` while a file is selected: the left pane
			// keeps the whole workbench, the splitter is the width handle, and the
			// diff pane owns its own header + scrollport.
			bodySplit: {
				flex: "1",
				minHeight: 0,
				display: "flex",
				flexDirection: "row",
				overflow: "hidden"
			},
			leftPane: {
				flex: "none",
				// border-box: DIFF_LEFT_PANE_WIDTH is the room the workbench really
				// takes, so the pane width math and the panel edge agree.
				boxSizing: "border-box",
				width: 300,
				minWidth: 0,
				padding: "10px 12px 12px",
				// The two panes are separated by this edge instead of a draggable
				// divider: the width handle is the panel's own right edge.
				borderRight: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.2))",
				overflowY: "auto"
			},
			// The panel's right edge, as the diff's width handle (the whole panel
			// grows with it; the workbench keeps its width).
			resizeHandle: {
				position: "absolute",
				top: 0,
				right: 0,
				// The bottom grip owns the last `PANEL_RESIZE_GRIP` pixels.
				bottom: 6,
				width: 6,
				cursor: "col-resize",
				touchAction: "none",
				background: "transparent"
			},
			resizeHandleActive: {
				background: "var(--dsw-alias-interactive-bg-hover-solid, rgba(127,127,127,0.3))"
			},
			// The diff panel's bottom edge, as its height handle. Only rendered
			// with a file open (the two-pane layout); the single-column panel
			// stays content-sized.
			resizeHeightHandle: {
				position: "absolute",
				left: 0,
				right: 0,
				bottom: 0,
				height: 6,
				cursor: "row-resize",
				touchAction: "none",
				background: "transparent"
			},
			diffPane: {
				flex: "1",
				minWidth: 0,
				display: "flex",
				flexDirection: "column",
				overflow: "hidden"
			},
			diffHeader: {
				flex: "none",
				display: "flex",
				alignItems: "center",
				gap: 6,
				flexWrap: "wrap",
				padding: "8px 10px",
				borderBottom: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.2))"
			},
			diffPath: {
				flex: "1 1 auto",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
				fontSize: 12,
				fontWeight: 600,
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			scopeChip: {
				flex: "none",
				lineHeight: "18px",
				padding: "0 8px",
				borderRadius: 999,
				border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.25))",
				background: "transparent",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				font: "inherit",
				fontSize: 11,
				cursor: "pointer"
			},
			scopeChipActive: {
				flex: "none",
				lineHeight: "18px",
				padding: "0 8px",
				borderRadius: 999,
				border: "1px solid transparent",
				background: "color-mix(in srgb, var(--dsw-alias-state-business-primary, #4f8cff) 16%, transparent)",
				color: "var(--dsw-alias-label-primary, #e5e7eb)",
				font: "inherit",
				fontSize: 11,
				cursor: "pointer"
			},
			diffScroll: {
				flex: "1",
				minHeight: 0,
				overflow: "auto",
				padding: "6px 0",
				// Keep the horizontal scrollbar clear of the bottom-edge height
				// grip (`PANEL_RESIZE_GRIP` tall), so grabbing the bar never resizes.
				marginBottom: 6
			},
			diffRow: {
				display: "flex",
				alignItems: "flex-start",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				fontSize: 12,
				lineHeight: "18px",
				// `max-content` keeps a long line's row as wide as its text, so the
				// added/removed background runs the whole length of the horizontal
				// scroll. `diffRowView` drops it to 0 when wrapping is on, where it
				// would otherwise prevent the wrap from ever firing.
				minWidth: "max-content",
				width: "100%"
			},
			diffGutter: {
				flex: "none",
				width: 34,
				textAlign: "right",
				paddingRight: 6,
				color: "var(--dsw-alias-label-tertiary, #6b7280)",
				userSelect: "none",
				WebkitUserSelect: "none"
			},
			diffText: {
				flex: "1",
				minWidth: 0,
				paddingRight: 12,
				tabSize: 4,
				whiteSpace: "pre"
			},
			diffAddRow: {
				background: "rgba(52,199,89,0.14)",
				color: "var(--dsw-alias-state-success-primary, #34c759)"
			},
			diffDelRow: {
				background: "rgba(239,68,68,0.14)",
				color: "var(--dsw-alias-state-error-primary, #ef4444)"
			},
			diffHunkRow: {
				background: "rgba(79,140,255,0.12)",
				color: "var(--dsw-alias-state-business-primary, #4f8cff)"
			},
			diffMetaRow: {
				color: "var(--dsw-alias-label-tertiary, #6b7280)"
			},
			diffNotice: {
				margin: "6px 10px",
				padding: "6px 8px",
				borderRadius: 8,
				fontSize: 12,
				lineHeight: "18px",
				background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12))",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			statusTag: {
				flex: "none",
				fontSize: 11,
				lineHeight: "16px",
				padding: "0 6px",
				borderRadius: 4,
				background: "color-mix(in srgb, var(--dsw-alias-label-primary, #e5e7eb) 10%, transparent)",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			logRow: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontSize: 12,
				lineHeight: "18px",
				padding: "3px 6px",
				borderRadius: 6,
				minWidth: 0
			},
			logSha: {
				flex: "none",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				fontSize: 11,
				color: "var(--dsw-alias-label-secondary, #c8ccd2)"
			},
			logSubject: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
				color: "var(--dsw-alias-label-primary, #e5e7eb)"
			},
			output: {
				// Sits at the top of the body, so the breathing room belongs below it.
				// The card itself is one localized summary line tall; git's own words
				// live in `outputDetail`, behind the toggle.
				marginBottom: 8,
				padding: "6px 10px",
				borderRadius: 8,
				fontSize: 12,
				lineHeight: "18px"
			},
			outputLine: {
				display: "flex",
				alignItems: "center",
				gap: 8
			},
			outputSummary: {
				flex: "1",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			outputToggle: {
				flex: "none",
				padding: "0 6px",
				height: 20,
				border: "1px solid currentColor",
				borderRadius: 6,
				background: "transparent",
				color: "inherit",
				font: "inherit",
				fontSize: 11,
				lineHeight: "18px",
				cursor: "pointer"
			},
			outputDetail: {
				marginTop: 6,
				paddingTop: 6,
				borderTop: "1px solid color-mix(in srgb, currentColor 30%, transparent)",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				fontSize: 11,
				lineHeight: "16px",
				wordBreak: "break-word",
				maxHeight: 160,
				overflowY: "auto",
				whiteSpace: "pre-wrap"
			},
			outputOk: {
				background: "color-mix(in srgb, var(--dsw-alias-state-success-primary, #34c759) 14%, transparent)",
				color: "var(--dsw-alias-state-success-primary, #34c759)"
			},
			outputError: {
				background: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 14%, transparent)",
				color: "var(--dsw-alias-state-error-primary, #ef4444)"
			},
			dockWrap: {
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				maxWidth: "100%",
				fontSize: 12,
				lineHeight: "20px",
				color: "var(--dsw-alias-label-secondary, #c8ccd2)",
				whiteSpace: "nowrap",
				overflow: "hidden",
				textOverflow: "ellipsis",
				cursor: "pointer"
			}
		};

		/** Truncate a display string. */
		function shortText(value, max) {
			var text = typeof value === "string" ? value : String(value);
			return text.length > max ? text.slice(0, max - 1) + "…" : text;
		}

		/**
		 * The model route one session's AI draft should use, or null to let the
		 * host fall back to its first registered provider route.
		 *
		 * Two host generations carry the same `modelSelection` projection: the
		 * row's own `projectionValues` (present since 0.1.6) and, since 0.1.7,
		 * the snapshot's per-session `projectionsBySession[id].values`. Read the
		 * row first, then the shared record, so neither generation loses a route
		 * the user already chose. `next` (a pending pick) beats `lastUsed`.
		 *
		 * @param summary - `byId[sessionId]` row, when the snapshot has one.
		 * @param sessions - the whole `useSessions` snapshot (may be undefined).
		 * @param sessionId - the bound session id, or null/undefined.
		 * @returns `{ provider, model }`, or null.
		 */
		function sessionModelRoute(summary, sessions, sessionId) {
			var selection = summary && summary.projectionValues ? summary.projectionValues.modelSelection : undefined;
			if (!selection && sessionId !== null && sessionId !== undefined && sessions && sessions.projectionsBySession) {
				var record = sessions.projectionsBySession[sessionId];
				selection = record && record.values ? record.values.modelSelection : undefined;
			}
			if (!selection) return null;
			var effective = selection.next || selection.lastUsed;
			if (!effective || !effective.provider || !effective.model) return null;
			return { provider: effective.provider, model: effective.model };
		}

		/**
		 * Strip ANSI/VT escape sequences from git's human-readable output.
		 *
		 * `git push` forwards the remote's own sideband banner verbatim — Gitee,
		 * for one, decorates "Powered by GITEE.COM" with SGR codes, and its first
		 * sequence is even truncated (`ESC[0`) right before a complete one. A DOM
		 * is not a terminal: the ESC byte has no glyph, so only the parameters
		 * survived and the banner read `Powered by [0[01;33mGITEE.COM [0[m…`.
		 *
		 * Only `message` text passes through here. Diff bodies and paths must not:
		 * a file may legitimately contain ESC bytes and the pane shows it verbatim.
		 *
		 * @param text - a git message string (or anything else).
		 * @returns the text with escape sequences removed.
		 */
		function stripAnsiEscapes(text) {
			return (text === undefined || text === null ? "" : String(text))
				// OSC (window title / hyperlink): ESC ] … BEL or ESC \
				.replace(/\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)/g, "")
				// A complete CSI sequence: ESC [ params/intermediates final byte
				.replace(/\u001B\[[0-9;?]*[ -/]*[@-~]/g, "")
				// A truncated CSI (the remote's malformed banner): ESC [ params only
				.replace(/\u001B\[[0-9;?]*/g, "")
				// Any other two-character escape, then any surviving ESC.
				.replace(/\u001B[@-Z\\-_]/g, "")
				.replace(/\u001B/g, "");
		}

		/** Sanitize one RPC result's human-readable text, leaving data untouched. */
		function sanitizeResult(result) {
			if (result === null || typeof result !== "object") return result;
			var message = function (holder) {
				return holder !== null && typeof holder === "object" && typeof holder.message === "string"
					? Object.assign({}, holder, { message: stripAnsiEscapes(holder.message) })
					: holder;
			};
			var value = message(result.value);
			var error = message(result.error);
			if (value === result.value && error === result.error) return result;
			return Object.assign({}, result, { value: value, error: error });
		}

		/** Longest one-line summary an operation card shows before folding. */
		var OUTPUT_SUMMARY_MAX = 160;

		/**
		 * Word one operation result the default way: a summary the panel can
		 * localize from `action` (the store holds no translator), plus git's own
		 * output as collapsible detail.
		 *
		 * git's output is often several lines of advice — the LF/CRLF warning on
		 * every staged file, a remote's push banner — and showing it as the
		 * notification buries the answer to "did it work?". So success keeps git's
		 * words behind the toggle, and a failure shows the head of the diagnostic
		 * with the whole thing one click away.
		 *
		 * @param action - the operation name (`push`, `stage`, …).
		 * @param res - the raw RPC result.
		 * @param params - interpolation for the localized summary (e.g. `{ branch }`).
		 * @returns `{ kind, action, params, text, detail }`.
		 */
		function summarizeResult(action, res, params) {
			if (res && res.ok === true) {
				var raw = res.value && typeof res.value.message === "string" ? res.value.message.trim() : "";
				return { kind: "ok", action: action, params: params || null, text: null, detail: raw };
			}
			var message = res && res.error && res.error.message ? String(res.error.message).trim() : "";
			return {
				kind: "error",
				action: action,
				params: params || null,
				text: message === "" ? null : shortText(message, OUTPUT_SUMMARY_MAX),
				detail: message.length > OUTPUT_SUMMARY_MAX ? message : ""
			};
		}

		/**
		 * Decide what the network toolbar's primary button offers.
		 *
		 * The third button used to be commit-and-push only, which required a
		 * dirty tree AND a draft. A failed push leaves neither: the commit
		 * already landed, the tree is clean and the composer was cleared — so
		 * the button went dead and the only way to retry was a terminal, while
		 * the pill kept showing the unpushed count. With local commits still
		 * unpushed the button now offers a plain push instead.
		 *
		 * `dirty` + a draft → commit and push; otherwise, when the branch has
		 * commits its upstream does not (or has no upstream at all) → push them;
		 * otherwise the primary action is unavailable and `reason` names the
		 * localization key that says why.
		 *
		 * @param state - store snapshot (reads dirty / ahead / upstream / oid / detached).
		 * @param draft - the composer's message.
		 * @param amend - true while the panel is in "amend last commit" mode.
		 * @returns `{ action: "commitPush" | "push" }`, or `{ action: null, reason }`.
		 */
		function networkPrimary(state, draft, amend) {
			// Amending rewrites HEAD while commit-and-push stages, commits and pushes;
			// offering the composite action during an amend would silently do a normal
			// commit, so it steps aside and the button says why.
			if (amend === true) return { action: null, reason: "amend.conflict" };
			var hasDraft = typeof draft === "string" && draft.trim() !== "";
			var hasChanges = typeof state.dirty === "number" && state.dirty > 0;
			// Without an upstream every local commit is unpublished (git reports
			// no ahead/behind for such a branch), so a real commit is reason
			// enough to offer the push — that first push also sets the upstream.
			var unpushed = state.detached !== true && (
				(typeof state.ahead === "number" && state.ahead > 0) ||
				(state.upstream === null && typeof state.oid === "string" && state.oid !== "" && state.oid !== "(initial)")
			);
			if (hasChanges && hasDraft) return { action: "commitPush" };
			if (unpushed) return { action: "push" };
			return { action: null, reason: hasChanges ? "commit.empty" : "changes.none" };
		}

		/**
		 * The message a `stash push` gets from the panel.
		 *
		 * Deliberately NOT the composer's draft: a draft is a commit message the
		 * user is still writing, and reusing it as a stash label (then leaving it
		 * in the box) reads as if something was committed. A plain `WIP on <branch>`
		 * matches git's own default wording and is stable across locales.
		 * @param state - store snapshot.
		 * @returns `{ message }` ready for the `stash` endpoint.
		 */
		function stashDraft(state) {
			var branch = state !== null && typeof state === "object" && typeof state.branch === "string" && state.branch !== ""
				? state.branch
				: null;
			return { message: branch === null ? "WIP" : "WIP on " + branch };
		}

		/**
		 * Whether a stash would catch anything.
		 *
		 * `git stash push` (without `-u`) stores TRACKED changes only, so a tree
		 * whose every change is an untracked file would answer "no local changes to
		 * save". The panel disables the button up front with a reason instead of
		 * letting the click fail.
		 * @param state - store snapshot.
		 */
		function stashable(state) {
			if (state === null || typeof state !== "object" || !Array.isArray(state.changes)) return false;
			return state.changes.some(function (change) {
				return change !== null && typeof change === "object" && change.status !== "untracked";
			});
		}

		/**
		 * How one change row must be discarded, from its status label.
		 *
		 * The host re-reads the path and makes the same decision itself (this is
		 * never trusted across the wire); the browser needs it for the wording of
		 * the confirmation and to hide the control on conflicted entries.
		 * @param change - one `status.changes` entry.
		 * @returns `{ refuse, clean }`.
		 */
		function discardIntent(change) {
			var status = change !== null && typeof change === "object" ? change.status : null;
			if (status === "conflict") return { refuse: true, clean: false };
			return { refuse: false, clean: status === "untracked" };
		}

		/**
		 * The confirmation strip for one discard.
		 *
		 * Pure and exported for the same reason as the settings popover: the
		 * "which row did the user click" state lives in component state, and SSR
		 * runs no events, so the strip is rendered directly by the test.
		 * @param spec - `{ path, clean, busy, onApply, onCancel }`.
		 * @param t - the locale translator.
		 */
		function discardConfirmView(spec, t) {
			var input = spec !== null && typeof spec === "object" ? spec : {};
			var shownPath = typeof input.path === "string" ? shortText(input.path, 80) : "";
			var key = input.clean === true ? "discard.confirmUntracked" : "discard.confirm";
			return h("div", { key: "discard-confirm", "data-dsh-git": "discard-confirm", style: S.warn }, [
				h("span", { key: "txt", style: { flex: "1", minWidth: 0 } }, t(key, { path: shownPath })),
				h("button", {
					key: "apply",
					type: "button",
					"data-dsh-git": "discard-apply",
					style: Object.assign({}, S.button, {
						// Destructive, so it carries the error colour rather than the
						// primary fill (a delete is not the panel's happy path). `border`
						// is restated whole: overriding `borderColor` next to the
						// `border` shorthand logs a React style warning on every render.
						color: "var(--dsw-alias-state-error-primary, #ef4444)",
						border: "1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 45%, transparent)"
					}, input.busy === true ? S.buttonDisabled : null),
					disabled: input.busy === true,
					onClick: input.onApply
				}, t("discard.apply")),
				h("button", {
					key: "cancel",
					type: "button",
					"data-dsh-git": "discard-cancel",
					style: Object.assign({}, S.button, input.busy === true ? S.buttonDisabled : null),
					disabled: input.busy === true,
					onClick: input.onCancel
				}, t("discard.cancel"))
			]);
		}

		/**
		 * The amend row inside the commit card: a folded, low-weight toggle under
		 * the commit button, and while it is on the hint plus the "load the last
		 * message" button. It sits BELOW the composer on purpose — next to "stage
		 * all" a same-sized button is one misclick away from staging everything.
		 *
		 * `warning` is the pre-flight answer for a commit that already exists on a
		 * remote: amending it makes the next push a force push, which this plugin
		 * never performs, so the panel asks before the mode turns on. The mode
		 * stays off until the user confirms.
		 *
		 * Pure and exported so the render test can drive both states (SSR cannot
		 * click the toggle).
		 * @param spec - `{ on, loading, error, warning, onToggle, onLoad,
		 *   onConfirm, onCancel }`; `warning` is `{ refs, upstream }` or null.
		 * @param t - the locale translator.
		 */
		function amendView(spec, t) {
			var input = spec !== null && typeof spec === "object" ? spec : {};
			var on = input.on === true;
			var children = [
				h("button", {
					key: "toggle",
					type: "button",
					"data-dsh-git": "amend-toggle",
					"aria-pressed": on ? "true" : "false",
					"aria-expanded": on ? "true" : "false",
					style: Object.assign({}, S.amendFoldToggle, on ? S.amendToggleOn : null),
					disabled: input.loading === true,
					title: t("amend.toggle"),
					onClick: input.onToggle
				}, (on ? "✓ " : "▸ ") + t("amend.toggle"))
			];
			if (input.warning !== null && input.warning !== undefined) {
				var rawRefs = Array.isArray(input.warning.refs) ? input.warning.refs : [];
				var refsText = rawRefs.length > 0
					? rawRefs.join(", ")
					: (typeof input.warning.upstream === "string" && input.warning.upstream !== "" ? input.warning.upstream : t("amend.pushedUnknown"));
				children.push(h("div", { key: "warning", "data-dsh-git": "amend-warn", style: S.amendWarning }, [
					h("span", { key: "text", style: S.amendWarnText }, t("amend.pushedWarn", { refs: refsText })),
					h("button", {
						key: "confirm",
						type: "button",
						"data-dsh-git": "amend-warn-confirm",
						style: S.button,
						onClick: input.onConfirm
					}, t("amend.pushedOk")),
					h("button", {
						key: "cancel",
						type: "button",
						"data-dsh-git": "amend-warn-cancel",
						style: S.button,
						onClick: input.onCancel
					}, t("amend.pushedCancel"))
				]));
			}
			if (on) {
				if (input.loading !== true) {
					children.push(h("button", {
						key: "load",
						type: "button",
						"data-dsh-git": "amend-load",
						style: S.button,
						title: t("amend.load"),
						onClick: input.onLoad
					}, "↻ " + t("amend.load")));
				}
				children.push(h("span", { key: "hint", style: S.amendHint }, input.error ? String(input.error) : t("amend.hint")));
			}
			return h("div", { key: "amend", "data-dsh-git": "amend", style: S.amendRow }, children);
		}

		/**
		 * One operation-feedback card: the localized summary line and, when git
		 * said anything, git's own output behind a toggle. Pure and exported, so
		 * the render test can drive both states (SSR cannot click).
		 *
		 * @param result - `state.lastResult` (`{ kind, action, params, text, detail }`).
		 * @param t - the locale translator.
		 * @param open - whether the detail block is expanded.
		 * @param onToggle - called when the detail toggle is clicked.
		 * @returns the card element, or null without a result.
		 */
		function outputView(result, t, open, onToggle) {
			if (!result) return null;
			var summary = result.text !== undefined && result.text !== null && String(result.text) !== ""
				? String(result.text)
				: result.action
					? t("output." + result.action, result.params || undefined)
					: t(result.kind === "error" ? "output.failed" : "output.ok");
			var detail = typeof result.detail === "string" ? result.detail.trim() : "";
			var line = [
				h("span", { key: "text", style: S.outputSummary, title: summary }, summary)
			];
			if (detail !== "") {
				line.push(h("button", {
					key: "toggle",
					type: "button",
					"data-dsh-git": "output-toggle",
					style: S.outputToggle,
					"aria-expanded": open ? "true" : "false",
					onClick: onToggle
				}, (open ? "▴ " : "▾ ") + t(open ? "output.detailHide" : "output.detail")));
			}
			var children = [h("div", { key: "line", style: S.outputLine }, line)];
			if (open && detail !== "") {
				children.push(h("div", { key: "detail", "data-dsh-git": "output-detail", style: S.outputDetail }, detail));
			}
			return h("div", {
				key: "output",
				"data-dsh-git": "output",
				style: Object.assign({}, S.output, result.kind === "ok" ? S.outputOk : S.outputError)
			}, children);
		}

		/**
		 * Word one branch-switch result for the operation card.
		 *
		 * A successful tracking switch is confirmed with the branch that is
		 * actually checked out (`upstream/main` → `main`), not with the ref the
		 * user picked. A refused switch to a second remote's copy of a branch
		 * gets a localized sentence naming the collision and the way out: git's
		 * own words ("a branch named 'main' already exists") say nothing about
		 * what to do, so the default wording would surface only those.
		 *
		 * Pure and exported, so the render test can drive it without a click.
		 *
		 * @param res - the raw RPC result.
		 * @param params - `{ branch }`, the option value (a full ref for remotes).
		 * @param t - the locale translator.
		 * @returns a `summarizeResult`-shaped outcome.
		 */
		function checkoutResult(res, params, t) {
			var fallback = summarizeResult("checkout", res, params);
			if (res && res.ok === true) {
				var actual = res.value && res.value.branch ? String(res.value.branch) : null;
				if (actual !== null && params && params.branch !== actual) {
					return { kind: "ok", action: "checkout", params: { branch: actual }, text: null, detail: fallback.detail };
				}
				return fallback;
			}
			var details = res && res.error && res.error.details ? res.error.details : {};
			if (details.code === "checkout-remote-conflict" && details.local) {
				var ref = details.branch ? String(details.branch) : params && params.branch ? String(params.branch) : "";
				var local = String(details.local);
				var tracks = details.upstream ? String(details.upstream).replace(/^refs\/remotes\//, "") : null;
				fallback.text = tracks === null
					? t("checkout.conflictNoTrack", { branch: ref, local: local })
					: t("checkout.conflict", { branch: ref, local: local, tracks: tracks });
				// Replacing the summary would otherwise drop the host's own
				// diagnostic: this message is short enough to have been the
				// whole summary, so the default detail slot is empty and the
				// exact refs it names would become unreachable.
				var hostMessage = res && res.error && res.error.message ? String(res.error.message).trim() : "";
				if (fallback.detail === "" && hostMessage !== "") fallback.detail = hostMessage;
			}
			return fallback;
		}

		/** Rows a collapsed-by-default list shows before its "show all" footer. */
		var CHANGES_PREVIEW = 8;
		/** Same, for the recent-commit list (shorter rows, less to say). */
		var LOG_PREVIEW = 5;
		/** The stash card opens folded; three entries are its preview. */
		var STASH_PREVIEW = 3;

		/** The state colour one porcelain status carries, in theme tokens. */
		function changeTagStyle(status) {
			var color = status === "added" || status === "untracked"
				? "var(--dsw-alias-state-success-primary, #34c759)"
				: status === "deleted" || status === "conflict"
					? "var(--dsw-alias-state-error-primary, #ef4444)"
					: status === "renamed" || status === "copied"
						// `state-business-primary` is the real accent (deepseek blue);
						// `brand-primary` is the inverted contrast colour and would make
						// this chip white-on-white in the dark theme.
						? "var(--dsw-alias-state-business-primary, #4f8cff)"
						: status === "modified" || status === "changed"
							? "var(--dsw-alias-state-warn-primary, #f0a020)"
							: "var(--dsw-alias-label-secondary, #c8ccd2)";
			// `changeTag`'s background is `color-mix(currentColor…)`, so the tint
			// follows whichever colour the status carries.
			return Object.assign({}, S.changeTag, { color: color });
		}

		/**
		 * One collapsible list section: a full-width header toggle (chevron +
		 * label + count) and, while open, its rows plus a footer that expands the
		 * preview. Two separate states on purpose — the header collapses the
		 * section, the footer widens it — because one flag doing both made the
		 * chevron point the wrong way for a list that was already on screen.
		 *
		 * @param spec - `{ hook, label, count, open, all, cap, empty, rows, onToggle, onMore }`.
		 * @param t - the locale translator.
		 * @returns the section element.
		 */
		function sectionView(spec, t) {
			var header = h("button", {
				key: "header",
				type: "button",
				"data-dsh-git": spec.hook + "-header",
				style: Array.isArray(spec.actions) && spec.actions.length > 0
					? Object.assign({}, S.sectionHeader, S.sectionHeaderInRow)
					: S.sectionHeader,
				"aria-expanded": spec.open ? "true" : "false",
				onClick: spec.onToggle
			}, [
				h("span", { key: "chevron", style: S.sectionChevron }, spec.open ? "▾" : "▸"),
				h("span", { key: "label", style: S.sectionLabel }, spec.label),
				h("span", { key: "count", style: S.sectionCount }, String(spec.count))
			]);
			// Actions (the stash card's "stash" button) sit BESIDE the toggle, never
			// inside it: a <button> cannot contain another, and clicking an action
			// must not collapse the section. Sections without actions keep the old
			// one-button markup exactly (the browser tests locate `-header`).
			var children = Array.isArray(spec.actions) && spec.actions.length > 0
				? [h("div", { key: "headRow", "data-dsh-git": spec.hook + "-head", style: S.sectionHeadRow }, [
					header,
					h("div", { key: "actions", style: S.sectionActions }, spec.actions)
				])]
				: [header];
			if (spec.open) {
				var previewed = spec.all || spec.count <= spec.cap;
				children.push(h("div", {
					key: "body",
					"data-dsh-git": spec.hook + "-body",
					style: S.sectionBody
				}, spec.count === 0
					? h("div", { key: "empty", style: S.sectionEmpty }, spec.empty)
					: (previewed ? spec.rows : spec.rows.slice(0, spec.cap))));
				if (!previewed) {
					children.push(h("button", {
						key: "more",
						type: "button",
						"data-dsh-git": spec.hook + "-more",
						style: S.sectionMore,
						onClick: spec.onMore
					}, t("section.more", { count: spec.count })));
				} else if (spec.all && spec.count > spec.cap) {
					children.push(h("button", {
						key: "more",
						type: "button",
						"data-dsh-git": spec.hook + "-more",
						style: S.sectionMore,
						onClick: spec.onMore
					}, t("section.less")));
				}
			}
			return h("div", { key: spec.hook, "data-dsh-git": spec.hook, style: S.section }, children);
		}

		/** Call one /dsh-git-rpc endpoint. */
		function rpc(ctx, endpoint, args) {
			return ctx.connection.rpc.call("/dsh-git-rpc", endpoint, { args: args || {} }).then(sanitizeResult);
		}

		/**
		 * How long until the next automatic read, or null to stay paused until
		 * something wakes the poller (visibilitychange, opening the panel, the
		 * switch being turned back on).
		 *
		 * Pure so the browser test can drive it with a fake clock: the decision
		 * must not depend on React, the DOM, or a real timer.
		 * @param spec - `{ enabled, cwd, hidden, busy, panelOpen, failures, lastDurationMs }`.
		 * @returns milliseconds, or null for "do not schedule".
		 */
		function autoRefreshDelay(spec) {
			var input = spec !== null && typeof spec === "object" ? spec : {};
			if (input.enabled !== true) return null;
			if (typeof input.cwd !== "string" || input.cwd === "") return null;
			if (input.hidden === true) return null;
			// An operation is running: do not race it. The timer keeps ticking on
			// a short delay so polling resumes as soon as the action is over.
			if (input.busy !== null && input.busy !== undefined) return Math.round(AUTO_REFRESH_PANEL_MS / 2);
			var base = input.panelOpen === true ? AUTO_REFRESH_PANEL_MS : AUTO_REFRESH_IDLE_MS;
			// A slow `git status` (a huge repository) must not queue up: widen the
			// interval to four times the observed cost, capped.
			var last = typeof input.lastDurationMs === "number" && input.lastDurationMs > 0 ? input.lastDurationMs : 0;
			if (last > 0) base = Math.max(base, Math.min(last * 4, AUTO_REFRESH_MAX_MS));
			var failures = typeof input.failures === "number" && input.failures > 0 ? Math.floor(input.failures) : 0;
			if (failures > 0) base = Math.min(base * Math.pow(2, Math.min(failures, 4)), AUTO_REFRESH_MAX_MS);
			return Math.round(base);
		}

		/**
		 * Comparable signature of the DATA a load produced (never of UI state).
		 *
		 * Automatic reads are frequent; emitting a fresh snapshot when nothing
		 * changed re-renders the whole panel every few seconds for no reason (and
		 * can close an open native select). Polling therefore emits only when this
		 * signature moves. `panelOpen`, `settingsOpen`, `lastResult`, `refreshing`
		 * and the settings are UI state and stay out of it.
		 * @param frame - a store snapshot or an `applyData()` result.
		 */
		function frameSignature(frame) {
			if (frame === null || typeof frame !== "object") return "";
			return JSON.stringify([
				frame.cwd === undefined ? null : frame.cwd,
				frame.phase === undefined ? null : frame.phase,
				frame.repo === true,
				frame.branch === undefined ? null : frame.branch,
				frame.detached === true,
				frame.oid === undefined ? null : frame.oid,
				frame.upstream === undefined ? null : frame.upstream,
				typeof frame.ahead === "number" ? frame.ahead : 0,
				typeof frame.behind === "number" ? frame.behind : 0,
				typeof frame.dirty === "number" ? frame.dirty : 0,
				Array.isArray(frame.changes) ? frame.changes : [],
				Array.isArray(frame.local) ? frame.local : [],
				Array.isArray(frame.remote) ? frame.remote : [],
				Array.isArray(frame.commits) ? frame.commits : [],
				Array.isArray(frame.stashes) ? frame.stashes : [],
				frame.generateAvailable !== false
			]);
		}

		/**
		 * Comparable signature of one `diff` response. A silent re-read compares
		 * this before calling setState: re-rendering a 3000-row diff whose bytes
		 * did not change would throw away the scroll position for nothing.
		 * @param value - the `diff` endpoint's value.
		 */
		function diffValueSignature(value) {
			if (value === null || typeof value !== "object") return "";
			var side = function (entry) {
				if (entry === null || typeof entry !== "object") return null;
				return [
					entry.diff === undefined ? "" : entry.diff,
					entry.binary === true,
					entry.truncated === true
				];
			};
			return JSON.stringify([
				value.repo === true,
				value.path === undefined ? null : value.path,
				value.origPath === undefined ? null : value.origPath,
				value.untracked === true,
				typeof value.skipped === "number" ? value.skipped : 0,
				side(value.worktree),
				side(value.index)
			]);
		}

		/**
		 * The automatic reader: one recursive timeout, no interval, no polling
		 * library. Timers and the document are injectable so `test/render.mjs`
		 * can drive it with a fake clock instead of waiting real seconds.
		 *
		 * It owns the failure/back-off state and the visibility listener; it asks
		 * the owning store for the current snapshot and for one poll attempt, so
		 * the store keeps the only copy of the data.
		 * @param spec - `{ getState, pollOnce, timers, doc, now, hidden }`.
		 * @returns `{ start, stop, wake, reschedule, getStats }`.
		 */
		function createAutoRefresher(spec) {
			var input = spec !== null && typeof spec === "object" ? spec : {};
			var getState = typeof input.getState === "function" ? input.getState : function () { return {}; };
			var pollOnce = typeof input.pollOnce === "function" ? input.pollOnce : function () { return Promise.resolve({ ok: true, skipped: true }); };
			var timers = input.timers !== null && typeof input.timers === "object"
				? input.timers
				: { setTimeout: function (fn, ms) { return setTimeout(fn, ms); }, clearTimeout: function (handle) { clearTimeout(handle); } };
			var doc = input.doc !== undefined ? input.doc : (typeof document !== "undefined" ? document : null);
			var hidden = typeof input.hidden === "function"
				? input.hidden
				: function () { return doc !== null && doc !== undefined && doc.hidden === true; };
			var now = typeof input.now === "function" ? input.now : function () { return Date.now(); };

			var timer = null;
			var running = false;
			var pending = false;
			var failures = 0;
			var lastDuration = 0;

			function clearTimer() {
				if (timer !== null) {
					timers.clearTimeout(timer);
					timer = null;
				}
			}

			function delayFor(state) {
				return autoRefreshDelay({
					enabled: state === null || state === undefined ? false : state.autoRefresh !== false,
					cwd: state === null || state === undefined ? null : state.cwd,
					hidden: hidden() === true,
					busy: state === null || state === undefined ? null : (state.busy === undefined ? null : state.busy),
					panelOpen: state !== null && state !== undefined && state.panelOpen === true,
					failures: failures,
					lastDurationMs: lastDuration
				});
			}

			function schedule() {
				clearTimer();
				if (!running) return;
				var ms = delayFor(getState());
				if (ms === null) return;
				timer = timers.setTimeout(tick, ms);
			}

			function tick() {
				timer = null;
				if (!running) return;
				// Hidden / disabled / unbound: just re-arm (possibly to "paused").
				if (pending || delayFor(getState()) === null) {
					schedule();
					return;
				}
				pending = true;
				var started = now();
				var attempt;
				try {
					attempt = pollOnce();
				} catch (error) {
					attempt = Promise.reject(error);
				}
				Promise.resolve(attempt).then(function (outcome) {
					var spent = now() - started;
					lastDuration = typeof spent === "number" && spent > 0 ? spent : 0;
					failures = outcome !== null && typeof outcome === "object" && outcome.ok === false ? failures + 1 : 0;
				}, function () {
					failures += 1;
				}).then(function () {
					pending = false;
					schedule();
				});
			}

			function onVisibilityChange() {
				if (!running || hidden() === true) return;
				wake();
			}

			function start() {
				if (!running) {
					running = true;
					failures = 0;
					lastDuration = 0;
					if (doc !== null && doc !== undefined && typeof doc.addEventListener === "function") {
						doc.addEventListener("visibilitychange", onVisibilityChange);
					}
				}
				schedule();
				return function () { stop(); };
			}

			function stop() {
				running = false;
				pending = false;
				clearTimer();
				if (doc !== null && doc !== undefined && typeof doc.removeEventListener === "function") {
					doc.removeEventListener("visibilitychange", onVisibilityChange);
				}
			}

			/**
			 * Run one attempt immediately (opening the panel, coming back from a
			 * hidden tab, turning the switch back on) and re-arm afterwards.
			 */
			function wake() {
				if (!running || pending) return;
				clearTimer();
				tick();
			}

			return {
				start: start,
				stop: stop,
				wake: wake,
				reschedule: schedule,
				/** Test-only view: the back-off inputs and whether a timer is armed. */
				getStats: function () {
					return { running: running, pending: pending, failures: failures, lastDurationMs: lastDuration, armed: timer !== null };
				}
			};
		}

		/**
		 * Shared Git store: one load per cwd (deduplicated), real-time rebind on
		 * session/workspace change, and post-action refresh so every seat (panel
		 * + dock) sees the same truth. Module-level singleton per apply().
		 */
		function createGitStore(ctx) {
			var verbs = {
				status: function (cwd) { return rpc(ctx, "status", { cwd: cwd }); },
				branches: function (cwd) { return rpc(ctx, "branches", { cwd: cwd }); },
				checkout: function (cwd, branch) { return rpc(ctx, "checkout", { cwd: cwd, branch: branch }); },
				createBranch: function (cwd, branch, base) { return rpc(ctx, "createBranch", { cwd: cwd, branch: branch, base: base }); },
				fetch: function (cwd) { return rpc(ctx, "fetch", { cwd: cwd }); },
				pull: function (cwd) { return rpc(ctx, "pull", { cwd: cwd }); },
				stage: function (cwd) { return rpc(ctx, "stage", { cwd: cwd }); },
				stash: function (cwd, message, includeUntracked) {
					return rpc(ctx, "stash", { cwd: cwd, message: message, includeUntracked: includeUntracked === true });
				},
				stashPop: function (cwd, ref) { return rpc(ctx, "stashPop", { cwd: cwd, ref: ref }); },
				discard: function (cwd, path, origPath) {
					return rpc(ctx, "discard", { cwd: cwd, path: path, origPath: origPath === undefined ? null : origPath });
				},
				headMessage: function (cwd) { return rpc(ctx, "headMessage", { cwd: cwd }); },
				// Read-only pre-flight for the amend mode: `{ pushed, refs,
				// upstream }`. A failure here is not fatal — the panel enters the
				// mode anyway (the host still never force-pushes).
				amendCheck: function (cwd) { return rpc(ctx, "amendCheck", { cwd: cwd }); },
				diff: function (cwd, file, origFile) {
					return rpc(ctx, "diff", { cwd: cwd, path: file, origPath: origFile });
				},
				commit: function (cwd, message, amend) {
					return rpc(ctx, "commit", amend === true ? { cwd: cwd, message: message, amend: true } : { cwd: cwd, message: message });
				},
				push: function (cwd, sessionId) {
					// `sessionId` is optional and only used by the host's optional
					// forge-session integration: a panel push is not a shell tool call,
					// so the host asks forge-session to discover the branch's open
					// change request on its behalf. Older hosts ignore the field.
					return rpc(ctx, "push", sessionId === undefined || sessionId === null ? { cwd: cwd } : { cwd: cwd, sessionId: sessionId });
				},
				log: function (cwd) { return rpc(ctx, "log", { cwd: cwd, count: 10 }); },
				generateMessage: function (cwd, mode, provider, model, sessionId, language) {
					// The session travels with the request: session-labelled
					// providers reject an unidentified call, and the host forwards
					// a session id to its adapter only when one is present.
					// `language` is the forced output language from the settings
					// popover; absent means "let the model follow the repository".
					return rpc(ctx, "generateMessage", { cwd: cwd, mode: mode, provider: provider, model: model, sessionId: sessionId, language: language });
				}
			};

			/**
			 * The Session this store follows. The session-scoped seat (the input
			 * dock) binds it; dsh >= 0.1.6 removed `current` from the sessions
			 * list snapshot, so the root-scoped panel can no longer find the
			 * current Session by itself and follows this field instead.
			 */
			var sessionId = null;

			// The auto-refresh switch, read once from storage and republished by
			// idleState() on every emit. Same rule as the language setting: a
			// hard-coded default here would silently reset the user's choice on the
			// next status read. Off means "manual ↻ only", which is a legitimate
			// preference for a huge repository.
			var autoRefresh = readStoredAutoRefresh();

			// The commit-message language setting, read once from storage. It is
			// deliberately NOT state of one Session: it is a preference of the user
			// about how the panel writes, shared by every workspace and kept across
			// reloads. idleState() republishes it on every emit, so a refresh, a
			// workspace switch and a status read all keep it — a hard-coded `auto`
			// in idleState() would silently reset the setting on the next read.
			var storedLanguage = readStoredLanguage();
			var languageId = storedLanguage !== null && LANGUAGE_IDS.indexOf(storedLanguage.id) >= 0 ? storedLanguage.id : "auto";
			var languageText = storedLanguage !== null ? storedLanguage.text : "";

			function idleState() {
				return {
					sessionId: sessionId,
					cwd: null,
					phase: "idle",
					repo: false,
					branch: null,
					detached: false,
					oid: null,
					upstream: null,
					ahead: 0,
					behind: 0,
					dirty: 0,
					changes: [],
					local: [],
					remote: [],
					commits: [],
					stashes: [],
					error: null,
					busy: null,
					refreshing: false,
					lastResult: null,
					panelOpen: false,
					settingsOpen: false,
					generateLanguage: languageId,
					generateLanguageText: languageText,
					// Published from the closure every time, like the language: an
					// automatic read must not reset the switch to its default.
					autoRefresh: autoRefresh,
					// Conservative default: a host that predates the capability bit
					// (or a failed status read) still offers the draft button, and
					// the endpoint's own `llm-unavailable` answer is the fallback.
					generateAvailable: true
				};
			}

			var state = idleState();
			var listeners = new Set();
			var seq = 0;
			var inflight = null;
			/** Tick counter for the forced list refresh in {@link pollOnce}. */
			var pollTicks = 0;
			// The reader needs the store's snapshot and one poll attempt; both are
			// function declarations below (hoisted), so constructing it here is safe.
			var refresher = createAutoRefresher({
				getState: getSnapshot,
				pollOnce: pollOnce
			});

			function emit(next) {
				state = next;
				for (var fn of Array.from(listeners)) {
					try { fn(); } catch (error) { console.error("[dsh-git] store listener threw:", error); }
				}
			}

			function getSnapshot() { return state; }

			function subscribe(fn) {
				listeners.add(fn);
				return function () { listeners.delete(fn); };
			}

			function applyData(nextCwd, status, branches, log) {
				var sv = status && status.ok === true ? status.value : null;
				var bv = branches && branches.ok === true ? branches.value : null;
				var lv = log && log.ok === true ? log.value : null;
				// A reload is passive: it must not erase the last operation's
				// output line, which `act()` sets *before* refreshing.
				if (sv === null) {
					return Object.assign(idleState(), {
						cwd: nextCwd,
						phase: "error",
						error: status && status.error ? String(status.error.message || "git status failed") : "git status failed",
						panelOpen: state.panelOpen,
						settingsOpen: state.settingsOpen,
						lastResult: state.lastResult
					});
				}
				return Object.assign(idleState(), {
					cwd: nextCwd,
					phase: "ready",
					repo: sv.repo === true,
					branch: sv.branch || null,
					detached: sv.detached === true,
					oid: sv.oid || null,
					upstream: sv.upstream || null,
					ahead: typeof sv.ahead === "number" ? sv.ahead : 0,
					behind: typeof sv.behind === "number" ? sv.behind : 0,
					dirty: typeof sv.dirty === "number" ? sv.dirty : 0,
					changes: Array.isArray(sv.changes) ? sv.changes : [],
					local: bv !== null && Array.isArray(bv.local) ? bv.local : [],
					remote: bv !== null && Array.isArray(bv.remote) ? bv.remote : [],
					commits: lv !== null && Array.isArray(lv.commits) ? lv.commits : [],
					// An older host does not send `stashes`; the card simply stays
					// empty there instead of the panel crashing on undefined.
					stashes: Array.isArray(sv.stashes) ? sv.stashes : [],
					generateAvailable: sv.generate !== false,
					panelOpen: state.panelOpen,
					settingsOpen: state.settingsOpen,
					lastResult: state.lastResult
				});
			}

			function doRefresh(cwd) {
				var mySeq = ++seq;
				// Re-reading the SAME workspace keeps what is already on screen.
				// Flipping the body to "loading" for a few hundred milliseconds
				// collapsed the whole workbench and snapped it back — that is the
				// jump you saw after clicking ↻ or any action button. Only a first
				// load (or a workspace switch) has nothing to keep.
				var keep = cwd !== null && cwd === state.cwd && state.phase === "ready";
				// The operation card belongs to the repository the user was looking
				// at. A workspace switch (or the first load) must drop it: otherwise a
				// failed push from the PREVIOUS workspace stays pinned above another
				// repository's (clean) header — the stale "To github.com/… rejected"
				// banner under a different project's path. A same-workspace re-read
				// still keeps it, which is the "refreshing never flashes" rule.
				emit(Object.assign({}, state, {
					sessionId: sessionId,
					cwd: cwd,
					phase: keep ? state.phase : (cwd ? "loading" : "idle"),
					refreshing: keep,
					error: keep ? state.error : null,
					lastResult: keep ? state.lastResult : null
				}));
				if (!cwd) return Promise.resolve();
				return Promise.all([
					verbs.status(cwd),
					verbs.branches(cwd),
					verbs.log(cwd)
				]).then(function (results) {
					if (mySeq !== seq) return;
					emit(applyData(cwd, results[0], results[1], results[2]));
				}).catch(function (error) {
					if (mySeq !== seq) return;
					emit(Object.assign(idleState(), {
						cwd: cwd,
						phase: "error",
						error: error && error.message ? String(error.message) : String(error),
						panelOpen: state.panelOpen,
						settingsOpen: state.settingsOpen,
						lastResult: state.lastResult
					}));
				});
			}

			function refresh(cwd) {
				if (inflight !== null && inflight.cwd === cwd) return inflight.promise;
				var promise = doRefresh(cwd);
				inflight = { cwd: cwd, promise: promise };
				promise.finally(function () {
					if (inflight !== null && inflight.cwd === cwd) inflight = null;
				}).catch(function () {});
				return promise;
			}

			/**
			 * One silent automatic read, shared by the refresher.
			 *
			 * Unlike {@link refresh} this never paints "refreshing", never flips
			 * `phase`, and never emits an unchanged snapshot: it is a background
			 * recursion, not a user request. It starts with `status` (the cheap
			 * endpoint) and only pays for `branches` + `log` when the status side
			 * actually moved — plus one forced list refresh every
			 * {@link AUTO_REFRESH_LIST_EVERY} ticks so a fetch made outside the
			 * plugin still updates the remote-branch list.
			 *
			 * A failure is reported to the refresher (which backs off) but does NOT
			 * replace what is on screen: a host restart answering 405 for a moment
			 * must not turn a working workbench into an error card.
			 * @returns {Promise<{ ok: boolean, skipped?: boolean, changed?: boolean }>}
			 */
			function pollOnce() {
				var current = state;
				if (current.cwd === null || current.cwd === undefined) return Promise.resolve({ ok: true, skipped: true });
				// An action or a manual reload owns the store right now: stay out
				// of its way (and out of its seq handling).
				if (current.busy !== null || inflight !== null) return Promise.resolve({ ok: true, skipped: true });
				var cwd = current.cwd;
				var mySeq = seq;
				pollTicks += 1;
				var forceLists = pollTicks % AUTO_REFRESH_LIST_EVERY === 0;
				var keepBranches = { ok: true, value: { repo: true, current: state.branch, local: state.local, remote: state.remote } };
				var keepLog = { ok: true, value: { repo: true, commits: state.commits } };
				return verbs.status(cwd).then(function (res) {
					if (mySeq !== seq || state.cwd !== cwd) return { ok: true, skipped: true };
					var sv = res && res.ok === true ? res.value : null;
					if (sv === null) return { ok: false };
					var candidate = applyData(cwd, res, keepBranches, keepLog);
					if (!forceLists && frameSignature(candidate) === frameSignature(state)) return { ok: true };
					return Promise.all([verbs.branches(cwd), verbs.log(cwd)]).then(function (lists) {
						if (mySeq !== seq || state.cwd !== cwd) return { ok: true, skipped: true };
						var next = applyData(cwd, res, lists[0], lists[1]);
						if (frameSignature(next) === frameSignature(state)) return { ok: true };
						emit(next);
						return { ok: true, changed: true };
					});
				}).catch(function () {
					return { ok: false };
				});
			}

			/**
			 * Start/stop the automatic reader. Only `apply()` calls `start` (inside
			 * a ctx.effect, so the timeout is disposed with the plugin); the
			 * settings switch uses `setAutoRefresh`.
			 * @returns a dispose function.
			 */
			function startAutoRefresh() {
				// No DOM (SSR, host-mount, slot-mount, a Node test): there is no
				// timer to own here, and a stray one would keep the process alive.
				if (typeof document === "undefined") return function () {};
				return refresher.start();
			}

			/** Turn the automatic reader on/off from the settings popover. */
			function setAutoRefresh(enabled) {
				var next = enabled === true;
				if (next === autoRefresh) return;
				autoRefresh = next;
				writeStoredAutoRefresh(next);
				emit(Object.assign({}, state, { autoRefresh: next }));
				if (typeof document === "undefined") return;
				if (next) {
					refresher.start();
					// The user just asked for it: give them a read now, not in 4 s.
					refresher.wake();
				} else {
					refresher.stop();
				}
			}

			/**
			 * Bind the store to one Session and its workspace directory. The
			 * session-scoped seat calls this with the identity and cwd the
			 * framework gave it (`sessionId` slot prop + the sessions list it
			 * reads through `useSessions`); everything else — the root-scoped
			 * panel included — then reads the shared store.
			 * @param id - the Session identity, or undefined/null for "none".
			 * @param cwd - that Session's workspace directory, when it has one.
			 * @returns the refresh promise, so tests can await the first load.
			 */
			function bindSession(id, cwd) {
				var nextId = typeof id === "string" && id !== "" ? id : null;
				var nextCwd = typeof cwd === "string" && cwd !== "" ? cwd : null;
				if (nextId === sessionId && nextCwd === state.cwd) return undefined;
				sessionId = nextId;
				if (nextCwd === state.cwd) {
					// Two Sessions can share one workspace: the cwd is unchanged,
					// but the identity the panel resolves its model route from is
					// not, so publish it without another load.
					emit(Object.assign({}, state, { sessionId: sessionId }));
					return undefined;
				}
				var loading = refresh(nextCwd);
				// The first load is also what gives the poller a cwd to work with
				// (it arms nothing while the store is unbound). Arm it once the load
				// landed, at the cadence of the collapsed/open panel.
				if (loading !== undefined && typeof loading.then === "function") {
					loading.then(function () { refresher.reschedule(); });
				}
				return loading;
			}

			/**
			 * Run one action; on success force a fresh load; surfaces lastResult.
			 * `describe` lets a caller own the wording of both outcomes (used by
			 * generation, where the success value is the message itself and a
			 * failure code maps to a localized string). Without it the result is
			 * summarized by {@link summarizeResult}: a localized one-liner plus
			 * git's own output as detail. `params` interpolates that summary (e.g.
			 * `{ branch }`); the panel localizes it, since the store holds no `t`.
			 * Resolves with the raw RPC result so the caller can also act on it.
			 * @param name - the operation name (`push`, `commit`, …).
			 * @param run - performs the call.
			 * @param describe - optional wording override for both outcomes.
			 * @param params - optional interpolation for the default summary.
			 */
			function act(name, run, describe, params) {
				emit(Object.assign({}, state, { busy: name, lastResult: null }));
				return run().then(function (res) {
					var result = describe ? describe(res) : summarizeResult(name, res, params);
					emit(Object.assign({}, state, { busy: null, lastResult: result }));
					// Re-read even after a failure: the repository may still have
					// changed (a commit lands even when its push then fails), and the
					// next action depends on the REAL dirty/ahead counts — without
					// this a failed commit-and-push left the store believing nothing
					// had been committed and the "push again" button stayed hidden.
					// applyData() keeps lastResult, so the failure card survives.
					var cwd = state.cwd;
					return refresh(cwd).then(function () { return res; });
				}).catch(function (error) {
					// A transport failure is worded exactly like a git failure: the
					// same summary/detail split, so the card never grows a second shape.
					var failure = { ok: false, error: { message: error && error.message ? String(error.message) : String(error) } };
					emit(Object.assign({}, state, { busy: null, lastResult: summarizeResult(name, failure, params) }));
					var cwd = state.cwd;
					return refresh(cwd).then(function () { return undefined; });
				});
			}

			/**
			 * Open/close the workbench. Closing it also drops the settings popover:
			 * the panel component keeps its state while collapsed (it renders
			 * nothing), so a popover left open would spring back over the next open.
			 */
			function setPanelOpen(open) {
				emit(Object.assign({}, state, {
					panelOpen: open === true,
					settingsOpen: open === true ? state.settingsOpen : false
				}));
				// Opening the workbench is exactly when the user expects current
				// data, and the collapsed poll was running at the slow cadence: read
				// once now (the refresher also re-arms at the panel-speed interval).
				if (open === true && typeof document !== "undefined") refresher.wake();
			}

			/** Open/close the header's settings popover. */
			function setSettingsOpen(open) {
				emit(Object.assign({}, state, { settingsOpen: open === true }));
			}

			/**
			 * Persist the commit-message language. The settings popover is the only
			 * writer; both seats read it back through the shared state, so the select
			 * always shows what the next draft will actually ask for.
			 * @param id - a preset id, or `custom`.
			 * @param text - the custom language name (read only for `custom`).
			 */
			function setGenerateLanguage(id, text) {
				languageId = LANGUAGE_IDS.indexOf(id) >= 0 ? id : "auto";
				// Kept verbatim: this value is echoed back into a controlled text
				// field, and trimming on every keystroke eats the space a user just
				// typed. The directive is trimmed where it is actually read.
				languageText = typeof text === "string" ? text : "";
				writeStoredLanguage(languageId, languageText);
				emit(Object.assign({}, state, {
					generateLanguage: languageId,
					generateLanguageText: languageText
				}));
			}

			/**
			 * The language directive to send with a draft. `undefined` means "follow
			 * the repository" — which is also what an EMPTY custom field means: an
			 * empty string would be rejected by the host's validation instead of
			 * drafting, and "I typed nothing yet" must not break the button.
			 * @returns the language NAME, or undefined.
			 */
			function languageDirective() {
				if (languageId === LANGUAGE_CUSTOM_ID) {
					var trimmed = languageText.trim();
					return trimmed === "" ? undefined : trimmed;
				}
				var preset = LANGUAGE_PRESETS.filter(function (entry) { return entry.id === languageId; })[0];
				return preset === undefined ? undefined : preset.directive;
			}

			return {
				getSnapshot: getSnapshot,
				subscribe: subscribe,
				refresh: refresh,
				bindSession: bindSession,
				act: act,
				setPanelOpen: setPanelOpen,
				setSettingsOpen: setSettingsOpen,
				setGenerateLanguage: setGenerateLanguage,
				setAutoRefresh: setAutoRefresh,
				startAutoRefresh: startAutoRefresh,
				languageDirective: languageDirective,
				verbs: verbs
			};
		}

		/** Theme-matched colors for the native branch <select> dropdown list. */
		var OPTION_STYLE = {
			background: "var(--dsw-alias-bg-base, #1e1e1e)",
			color: "var(--dsw-alias-label-secondary, #c8ccd2)"
		};
		var OPTGROUP_STYLE = {
			background: "var(--dsw-alias-bg-base, #1e1e1e)",
			color: "var(--dsw-alias-label-secondary, #c8ccd2)",
			fontWeight: 600
		};

		/**
		 * The settings popover: one row per setting, anchored under the header.
		 *
		 * Pure and exported, so the render test can drive it directly — SSR runs no
		 * effects and the popover starts closed, so a static panel render never
		 * contains it. Everything it needs arrives through `spec`; the store's
		 * `generateLanguage` stays the single source of truth (the select is
		 * controlled), so the popover cannot drift from what the next draft sends.
		 *
		 * @param spec - `{ t, language, customText, onLanguage, onCustomText, onClose }`.
		 * @returns the popover element.
		 */
		function settingsView(spec) {
			var t = spec.t;
			var children = [
				h("div", { key: "head", style: S.settingsHead }, [
					h("span", { key: "title", style: S.settingsTitle }, t("settings.title")),
					h("button", {
						key: "close",
						type: "button",
						style: S.iconButton,
						onClick: spec.onClose,
						title: t("settings.close"),
						"aria-label": t("settings.close"),
						"data-dsh-git": "settings-close"
					}, "×")
				]),
				h("div", { key: "language", style: S.settingsRow }, [
					h("span", { key: "label", style: S.settingsLabel }, t("settings.language")),
					h("select", {
						key: "select",
						style: S.select,
						value: spec.language,
						title: t("settings.language"),
						"aria-label": t("settings.language"),
						"data-dsh-git": "settings-language",
						onChange: function (event) { spec.onLanguage(event.target.value); }
					}, LANGUAGE_IDS.map(function (id) {
						return h("option", { key: id, value: id, style: OPTION_STYLE }, t("settings.language." + id));
					}))
				])
			];
			// The free-form name only exists behind its own entry: a text field
			// shown beside the preset list would read as "type here too".
			if (spec.language === LANGUAGE_CUSTOM_ID) {
				children.push(h("input", {
					key: "custom",
					type: "text",
					style: S.input,
					value: spec.customText,
					placeholder: t("settings.language.customPlaceholder"),
					title: t("settings.language.customPlaceholder"),
					"aria-label": t("settings.language.customPlaceholder"),
					"data-dsh-git": "settings-language-text",
					onChange: function (event) { spec.onCustomText(event.target.value); }
				}));
			}
			children.push(h("div", { key: "hint", style: S.settingsHint }, t("settings.language.hint")));
			// Auto refresh: a row with a real switch (aria-pressed) instead of a
			// checkbox, matching the panel's other ghost buttons. It is a display
			// preference, not a repository setting — it applies to every workspace
			// and survives a reload (localStorage).
			children.push(h("div", { key: "auto", style: S.settingsRow }, [
				h("span", { key: "label", style: S.settingsLabel }, t("settings.autoRefresh")),
				h("button", {
					key: "switch",
					type: "button",
					style: Object.assign({}, S.button, { marginLeft: "auto" }),
					"aria-pressed": spec.autoRefresh === true ? "true" : "false",
					"data-dsh-git": "settings-auto-refresh",
					onClick: function () { spec.onAutoRefresh(!(spec.autoRefresh === true)); }
				}, t(spec.autoRefresh === true ? "settings.autoRefresh.on" : "settings.autoRefresh.off"))
			]));
			children.push(h("div", { key: "auto-hint", style: S.settingsHint }, t("settings.autoRefresh.hint")));
			return h("div", {
				key: "settings",
				style: S.settingsPopover,
				role: "dialog",
				"aria-label": t("settings.title"),
				"data-dsh-git": "settings-popover"
			}, children);
		}

		/**
		 * One branch option list for the switcher.
		 *
		 * Remote picks carry the FULL remote-tracking ref as both value and
		 * label (`origin/main`, `upstream/main`). Two remotes routinely carry a
		 * branch of the same name, and labelling them with the bare branch part
		 * made the duplicates indistinguishable — the option list looked like
		 * `main` twice with no way to tell which remote was which. The host
		 * resolves a full ref directly, so nothing is lost by sending it.
		 */
		function branchOptions(state, t) {
			var local = state.local.map(function (entry) {
				return h("option", { key: "l:" + entry.name, value: entry.name, style: OPTION_STYLE }, entry.name + (entry.current ? " ✓" : ""));
			});
			var remote = state.remote.map(function (entry) {
				return h("option", { key: "r:" + entry.name, value: entry.name, style: OPTION_STYLE }, entry.name);
			});
			var children = [];
			if (local.length > 0) children.push(h("optgroup", { key: "lg", label: t("group.local"), style: OPTGROUP_STYLE }, local));
			if (remote.length > 0) children.push(h("optgroup", { key: "rg", label: t("group.remote"), style: OPTGROUP_STYLE }, remote));
			return children;
		}

		/**
		 * Base-branch options for "new branch from…": local branch names plus
		 * the FULL remote-tracking refs (e.g. `origin/feature/x`) so the host
		 * can resolve them directly as the start point.
		 */
		function baseOptions(state, t) {
			var local = state.local.map(function (entry) {
				return h("option", { key: "l:" + entry.name, value: entry.name, style: OPTION_STYLE }, entry.name + (entry.current ? " ✓" : ""));
			});
			var remote = state.remote.map(function (entry) {
				return h("option", { key: "r:" + entry.name, value: entry.name, style: OPTION_STYLE }, entry.name);
			});
			var children = [];
			if (local.length > 0) children.push(h("optgroup", { key: "lg", label: t("group.local"), style: OPTGROUP_STYLE }, local));
			if (remote.length > 0) children.push(h("optgroup", { key: "rg", label: t("group.remote"), style: OPTGROUP_STYLE }, remote));
			return children;
		}

		/** The row kinds one parsed unified diff can produce. */
		var DIFF_ROW = {
			context: "context",
			add: "add",
			del: "del",
			hunk: "hunk",
			fileHeader: "fileHeader",
			meta: "meta",
			noNewline: "noNewline"
		};

		/** git's own bookkeeping lines, recognized only OUTSIDE a hunk. */
		var DIFF_FILE_HEADER = /^(diff --git |index |--- |\+\+\+ |new file mode|deleted file mode|old mode |new mode |similarity index|dissimilarity index|rename from |rename to |copy from |copy to |Binary files |GIT binary patch)/;

		/**
		 * Parse one unified diff into renderable rows.
		 *
		 * Line numbers are tracked from each hunk header, so every content row
		 * carries the old and/or the new number it belongs to. `--- `/`+++ ` count
		 * as file headers only outside a hunk: a deleted line whose own text starts
		 * with `--` looks exactly like one, and misreading it would silently drop a
		 * real change.
		 * @param text - unified diff text (several files may be concatenated).
		 * @returns `{ rows, additions, deletions, hunks }`.
		 */
		function parseUnifiedDiff(text) {
			var rows = [];
			var additions = 0;
			var deletions = 0;
			var hunks = 0;
			var oldLine = 0;
			var newLine = 0;
			var inHunk = false;
			var lines = String(text === undefined || text === null ? "" : text).split("\n");
			for (var i = 0; i < lines.length; i += 1) {
				var line = lines[i];
				// git ends a patch with a newline, so the split leaves one empty tail.
				if (i === lines.length - 1 && line === "") continue;
				if (line.indexOf("diff --git ") === 0) {
					inHunk = false;
					rows.push({ kind: DIFF_ROW.fileHeader, text: line, oldLine: null, newLine: null });
					continue;
				}
				if (line.indexOf("@@") === 0) {
					var match = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
					if (match !== null) {
						oldLine = Number(match[1]);
						newLine = Number(match[2]);
					}
					hunks += 1;
					inHunk = true;
					rows.push({ kind: DIFF_ROW.hunk, text: line, oldLine: null, newLine: null });
					continue;
				}
				if (!inHunk && DIFF_FILE_HEADER.test(line)) {
					rows.push({ kind: DIFF_ROW.fileHeader, text: line, oldLine: null, newLine: null });
					continue;
				}
				if (line.charAt(0) === "\\") {
					rows.push({ kind: DIFF_ROW.noNewline, text: line, oldLine: null, newLine: null });
					continue;
				}
				var marker = line.charAt(0);
				if (marker === "+") {
					rows.push({ kind: DIFF_ROW.add, text: line.slice(1), oldLine: null, newLine: newLine });
					newLine += 1;
					additions += 1;
				} else if (marker === "-") {
					rows.push({ kind: DIFF_ROW.del, text: line.slice(1), oldLine: oldLine, newLine: null });
					oldLine += 1;
					deletions += 1;
				} else if (marker === " ") {
					rows.push({ kind: DIFF_ROW.context, text: line.slice(1), oldLine: oldLine, newLine: newLine });
					oldLine += 1;
					newLine += 1;
				} else {
					rows.push({ kind: DIFF_ROW.meta, text: line, oldLine: null, newLine: null });
				}
			}
			return { rows: rows, additions: additions, deletions: deletions, hunks: hunks };
		}

		/**
		 * Turn one side of the host's `diff` value into render state: the parsed
		 * rows plus the flags that decide which notices the pane shows. Parsing
		 * happens once per read, not per render, because a diff may be large.
		 * @param side - `{ diff, binary, truncated }` as the host sent it.
		 */
		function parseDiffSide(side) {
			var data = side !== null && typeof side === "object" ? side : {};
			var text = typeof data.diff === "string" ? data.diff : "";
			var parsed = parseUnifiedDiff(text);
			// Binary evidence is per file (an untracked directory expands into
			// many files), so the side carries names instead of one whole-side
			// flag: `binary` stays "nothing but a blob", `binaryPaths` lists the
			// blobs hidden from a side that also has text hunks.
			var binaryPaths = Array.isArray(data.binaryPaths)
				? data.binaryPaths.filter(function (entry) { return typeof entry === "string" && entry !== ""; })
				: [];
			return {
				empty: text.trim() === "",
				binary: data.binary === true,
				binaryPaths: binaryPaths,
				truncated: data.truncated === true,
				text: text,
				rows: parsed.rows,
				additions: parsed.additions,
				deletions: parsed.deletions,
				hunks: parsed.hunks
			};
		}

		/** Rows rendered at once before the pane offers "show all". */
		var DIFF_RENDER_MAX = 1500;
		/** Fixed height of one unwrapped diff row; matches `S.diffRow.lineHeight`. */
		var DIFF_ROW_HEIGHT = 18;
		/** Rows rendered beyond the measured viewport, so fast scrolling never blanks. */
		var DIFF_OVERSCAN = 8;
		/** Viewport height assumed until the scroll box has been measured. */
		var DIFF_VIEWPORT_FALLBACK = 480;
		/** Below this row count the pane renders everything (no windowing cost). */
		var DIFF_VIRTUAL_MIN_ROWS = 200;

		/**
		 * The slice of rows an unwrapped diff renders for one scroll position.
		 *
		 * An unwrapped row has a fixed height (`lineHeight: 18px`), so a large
		 * diff is windowed instead of being turned into one DOM node per line:
		 * "show all" on a 20 000-line diff used to mount ~80 000 elements at
		 * once. The returned `top`/`bottom` are the spacer heights that keep the
		 * scrollbar honest. Pure and deterministic, so the render test can drive
		 * it directly (SSR runs no effects and never scrolls).
		 * @param total - row count of the side.
		 * @param scrollTop - scroll offset of the diff body, in pixels.
		 * @param viewportHeight - measured height of the diff body.
		 * @param rowHeight - one row's height in pixels.
		 * @param overscan - extra rows above and below the viewport.
		 * @returns `{ start, end, top, bottom }` (end exclusive).
		 */
		function diffWindow(total, scrollTop, viewportHeight, rowHeight, overscan) {
			var count = Number.isInteger(total) && total > 0 ? total : 0;
			var height = typeof rowHeight === "number" && rowHeight > 0 ? rowHeight : DIFF_ROW_HEIGHT;
			var pad = typeof overscan === "number" && overscan >= 0 ? overscan : DIFF_OVERSCAN;
			var seen = typeof viewportHeight === "number" && viewportHeight > 0 ? viewportHeight : DIFF_VIEWPORT_FALLBACK;
			var offset = typeof scrollTop === "number" && scrollTop > 0 ? scrollTop : 0;
			if (count === 0) return { start: 0, end: 0, top: 0, bottom: 0 };
			var start = Math.max(0, Math.min(count, Math.floor(offset / height) - pad));
			var end = Math.max(start, Math.min(count, Math.ceil((offset + seen) / height) + pad));
			return { start: start, end: end, top: start * height, bottom: (count - end) * height };
		}

		/** Width of the diff pane when a file is opened, and its readable floor. */
		var DIFF_DEFAULT_WIDTH = 560;
		var DIFF_MIN_WIDTH = 240;
		/** Width of the workbench pane, the panel's own border, and its viewport margin. */
		var DIFF_LEFT_PANE_WIDTH = 300;
		var PANEL_BORDER_WIDTH = 2;
		var PANEL_MARGIN = 24;
		/** Grab width of the panel's right-edge resize handle. */
		var PANEL_RESIZE_GRIP = 6;
		/** Air between the window's top chrome band and a dragged panel. */
		var PANEL_TOP_GAP = 4;

		/**
		 * One custom property of the root element, trimmed, or null when the
		 * document (SSR, tests, a non-Desktop page) cannot answer.
		 * @param name - the custom property name, `--dsh-*`.
		 */
		function rootStyleValue(name) {
			try {
				if (typeof document === "undefined" || document === null) return null;
				var root = document.documentElement;
				if (!root || typeof window === "undefined" || window === null) return null;
				if (typeof window.getComputedStyle !== "function") return null;
				var value = window.getComputedStyle(root).getPropertyValue(name);
				if (value === null || value === undefined) return null;
				var text = String(value).trim();
				return text === "" ? null : text;
			} catch (error) {
				return null;
			}
		}

		/**
		 * Smallest `top` the panel may take: the window's top chrome band when the
		 * shell publishes one (Windows caption row, macOS chrome strip), else 0.
		 *
		 * Electron's `-webkit-app-region: drag` is a GEOMETRY rule, not a stacking
		 * one: a fixed overlay dropped into that band cannot be clicked or dragged,
		 * no matter its z-index. The shell publishes the band height on the root
		 * element (`--dsh-frame-top-clearance`), so the drag clamp stops the panel
		 * below the band instead of inside it.
		 * @returns the inset in pixels, 0 when the page reports no band.
		 */
		function panelTopInset() {
			var raw = rootStyleValue("--dsh-frame-top-clearance")
				|| rootStyleValue("--dsh-windows-titlebar-height")
				|| rootStyleValue("--dsh-frame-chrome-top");
			var px = parseFloat(raw === null ? "" : raw);
			if (!isFinite(px) || px <= 0) return 0;
			return Math.min(px + PANEL_TOP_GAP, 240);
		}

		/**
		 * Where a dragged panel may land: inside the viewport, horizontally never
		 * fully off-screen, and vertically below the window's drag band.
		 * @param left - wanted left edge in px.
		 * @param top - wanted top edge in px.
		 * @param width - panel width in px.
		 * @param height - panel height in px (unused by the horizontal clamp).
		 * @returns the clamped `{left, top}`.
		 */
		function clampDragPos(left, top, width, height) {
			var vw = (typeof window !== "undefined" && window.innerWidth) || 1920;
			var vh = (typeof window !== "undefined" && window.innerHeight) || 1080;
			var w = width || 400;
			var hh = height || 200;
			var minTop = panelTopInset();
			var maxLeft = Math.max(0, vw - Math.min(w, 120));
			var maxTop = Math.max(minTop, vh - 40);
			return {
				left: Math.min(Math.max(0, left), maxLeft),
				top: Math.min(Math.max(minTop, top), maxTop)
			};
		}
		/**
		 * Height the panel takes while the diff pane is open: a fixed height, not a
		 * cap. With a cap the panel's height followed its content, so the moment the
		 * diff arrived the pane grew and — anchored by `bottom` — the whole panel
		 * jumped (the flash you saw when opening a diff). The `min()` keeps the panel
		 * on screen in a short window (168px is the panel's bottom offset).
		 */
		var DIFF_PANEL_HEIGHT = "min(72vh, calc(100vh - 184px))";

		/** Floor for a hand-resized diff panel, and the air kept below its bottom edge. */
		var DIFF_MIN_HEIGHT = 220;
		var PANEL_BOTTOM_GAP = 12;

		/**
		 * Bound a hand-resized diff panel's height: the bottom edge may move down
		 * to the viewport edge (minus a small gap), never past it, and the panel
		 * keeps enough height to show its header plus a few diff rows.
		 *
		 * The panel is anchored by its TOP edge while the height is dragged, so
		 * `top` is the fixed side of the clamp.
		 * @param value - wanted height in px.
		 * @param top - the panel's top edge in px.
		 * @returns the clamped height in whole pixels.
		 */
		function clampDiffHeight(value, top) {
			var vh = (typeof window !== "undefined" && window.innerHeight) || 1080;
			var y = typeof top === "number" && isFinite(top) ? top : 0;
			var room = Math.floor(vh - y - PANEL_BOTTOM_GAP);
			// A very short window can leave less than the floor; never demand
			// more room than exists above 120px, and never return less than room.
			var floor = Math.min(DIFF_MIN_HEIGHT, Math.max(120, room));
			var wanted = typeof value === "number" && isFinite(value) ? value : floor;
			return Math.round(Math.min(Math.max(floor, wanted), Math.max(floor, room)));
		}

		/**
		 * The panel's box in either mode: the compact single column, or workbench +
		 * diff. Its height is the shared CSS default unless the user dragged the
		 * bottom edge (`diffHeight`), so opening or re-reading a diff never moves
		 * the panel on its own.
		 * @param selected - the change the diff pane shows, or null.
		 * @param diffWidth - width of the diff pane.
		 * @param diffHeight - hand-picked panel height in px; omitted/`null`
		 *   keeps the shared CSS default so opening and re-reading a diff never
		 *   moves the panel on its own.
		 * @returns the panel's inline style.
		 */
		function panelBoxStyle(selected, diffWidth, diffHeight) {
			var box = Object.assign({}, S.panel, {
				width: selected === null ? S.panel.width : DIFF_LEFT_PANE_WIDTH + PANEL_BORDER_WIDTH + diffWidth
			});
			if (selected !== null) {
				var height = typeof diffHeight === "number" && isFinite(diffHeight) && diffHeight > 0
					? Math.round(diffHeight) + "px"
					: DIFF_PANEL_HEIGHT;
				box.height = height;
				box.maxHeight = height;
			}
			return box;
		}

		/** The last path segment, for chip-sized text. */
		function baseName(file) {
			var text = String(file === undefined || file === null ? "" : file);
			var slash = Math.max(text.lastIndexOf("/"), text.lastIndexOf("\\"));
			return slash === -1 ? text : text.slice(slash + 1);
		}

		/**
		 * One row of the diff body: the two line-number gutters, then the text.
		 * Colours come from the theme's state tokens (with rgba fallbacks), so the
		 * added/removed rows stay readable in both light and dark themes.
		 * @param row - a row from `parseUnifiedDiff`.
		 * @param key - React key.
		 * @param wrap - whether long lines wrap instead of scrolling.
		 */
		function diffRowView(row, key, wrap) {
			var style = Object.assign({}, S.diffRow);
			// Unwrapped rows take their natural width so the horizontal scroll runs
			// the patch's full length; a wrapped row must NOT keep `max-content`,
			// or the row stays as wide as its longest line.
			if (wrap === true) style = Object.assign(style, { minWidth: 0 });
			if (row.kind === DIFF_ROW.add) style = Object.assign(style, S.diffAddRow);
			else if (row.kind === DIFF_ROW.del) style = Object.assign(style, S.diffDelRow);
			else if (row.kind === DIFF_ROW.hunk) style = Object.assign(style, S.diffHunkRow);
			else if (row.kind !== DIFF_ROW.context) style = Object.assign(style, S.diffMetaRow);
			var code = row.kind === DIFF_ROW.add ? "+" : row.kind === DIFF_ROW.del ? "-" : row.kind === DIFF_ROW.context ? " " : "";
			var text = code === "" ? row.text : code + row.text;
			// The wrap belongs on the TEXT span: `S.diffText` carries its own
			// `white-space: pre`, which would win over the row's value and leave a
			// wrapped row overflowing anyway.
			var textStyle = wrap === true
				? Object.assign({}, S.diffText, { whiteSpace: "pre-wrap", wordBreak: "break-word" })
				: S.diffText;
			return h("div", {
				key: key,
				style: style,
				"data-dsh-git": "diff-row",
				"data-kind": row.kind
			}, [
				h("span", { key: "old", style: S.diffGutter }, row.oldLine === null || row.oldLine === undefined ? "" : String(row.oldLine)),
				h("span", { key: "new", style: S.diffGutter }, row.newLine === null || row.newLine === undefined ? "" : String(row.newLine)),
				h("span", { key: "text", style: textStyle }, text)
			]);
		}

		/**
		 * The right-hand pane of the workbench: one changed file's unified diff.
		 *
		 * The pane owns its own reads. Two things drive them:
		 *
		 *   - `changeVersion`, the panel's signature of THIS file (its status
		 *     letters, oid, path, rename pair) for an explicit reload after
		 *     staging, committing, switching a branch or a manual ↻. The whole
		 *     repository's version is deliberately NOT used here: an automatic
		 *     poll that moves one unrelated file would otherwise reload this diff
		 *     every few seconds and throw the scroll position away.
		 *   - its own silent timer while the panel's auto refresh is on. Editing
		 *     the SAME file keeps its status letters, so the version alone cannot
		 *     see the new bytes; the timer re-reads and only updates when the
		 *     patch actually changed (see `loadDiff`).
		 *
		 * The side of the index shown follows the data by default — unstaged when
		 * it has anything, staged otherwise — and an explicit pick sticks until
		 * the file changes (the panel remounts this pane per file with a React
		 * key).
		 *
		 * @param props - `{ store, t, cwd, change, changeVersion, autoRefresh, onClose }`.
		 */
		function GitDiffPane(props) {
			var store = props.store;
			var t = props.t;
			var cwd = props.cwd;
			var change = props.change;
			var changeVersion = props.changeVersion;
			var autoRefresh = props.autoRefresh !== false;
			var onClose = props.onClose;

			var readRef = React.useState({ phase: "loading", error: null, value: null, worktree: null, index: null });
			var read = readRef[0];
			var setRead = readRef[1];
			// null = follow the data (unstaged if it has anything, else staged).
			var scopeRef = React.useState(null);
			var scope = scopeRef[0];
			var setScope = scopeRef[1];
			// The wrap switch is a reading preference: read it from storage so a
			// file opened after a reload (or another file in the same session)
			// keeps wrapping instead of resetting to scrolling on every selection.
			var wrapRef = React.useState(function () { return readStoredDiffWrap(); });
			var wrap = wrapRef[0];
			var setWrap = wrapRef[1];
			var copiedRef = React.useState(false);
			var copied = copiedRef[0];
			var setCopied = copiedRef[1];
			// Windowing state. An unwrapped row has a fixed height, so the pane
			// renders only the visible slice plus an overscan (`diffWindow`);
			// the wrapped view has no predictable row height and is paged
			// instead (each "show more" adds DIFF_RENDER_MAX rows).
			var scrollTopRef = React.useState(0);
			var scrollTop = scrollTopRef[0];
			var setScrollTop = scrollTopRef[1];
			var viewportRef = React.useState(0);
			var viewportH = viewportRef[0];
			var setViewportH = viewportRef[1];
			var shownRowsRef = React.useState(DIFF_RENDER_MAX);
			var shownRows = shownRowsRef[0];
			var setShownRows = shownRowsRef[1];
			var scrollBox = React.useRef(null);
			var nonceRef = React.useState(0);
			var nonce = nonceRef[0];
			var setNonce = nonceRef[1];
			var seqRef = React.useRef(0);
			// The latest settled read, mirrored for the silent re-read: it compares
			// against this to skip a setState when the patch bytes did not change.
			var readLatest = React.useRef(null);
			readLatest.current = read;
			var copiedTimer = React.useRef(null);

			// Measure the scroll box: windowing needs the real viewport height, and
			// a panel resize changes it. Re-attached on each read/side/wrap change,
			// then kept current by a ResizeObserver (no polling).
			React.useEffect(function () {
				var node = scrollBox.current;
				if (node === null) return undefined;
				var measure = function () {
					var height = node.clientHeight;
					if (height <= 0) return;
					setViewportH(function (previous) { return previous === height ? previous : height; });
				};
				measure();
				if (typeof ResizeObserver !== "function") return undefined;
				var observer = new ResizeObserver(measure);
				observer.observe(node);
				return function () { observer.disconnect(); };
			}, [read.phase, scope, wrap]);

			var file = change ? change.file : null;
			var origFile = change ? change.origFile : null;

			/**
			 * Read this file's diff.
			 *
			 * `silent` is the automatic re-read: the rows stay on screen (no
			 * loading state), the scroll offset is kept, and an unchanged patch
			 * does not even call setState. The explicit read (a new file, a moved
			 * change version, the pane's own reload button) behaves exactly as it
			 * always did.
			 * @param options - `{ silent }`.
			 */
			function loadDiff(options) {
				var silent = options !== null && typeof options === "object" && options.silent === true;
				if (!cwd || !file) return;
				var mySeq = seqRef.current + 1;
				seqRef.current = mySeq;
				var previous = readLatest.current;
				var keep = silent && previous !== null && previous.phase === "ready";
				if (!silent) {
					// A new file (or an explicit reload of the same one) starts at the
					// top: the previous scroll offset belongs to a different row set.
					setScrollTop(0);
					if (scrollBox.current !== null) scrollBox.current.scrollTop = 0;
					setRead({ phase: "loading", error: null, value: null, worktree: null, index: null });
				}
				store.verbs.diff(cwd, file, origFile).then(function (res) {
					if (seqRef.current !== mySeq) return;
					if (!res || res.ok !== true) {
						// A failed automatic re-read must not replace a good diff with
						// an error card; the next tick retries.
						if (keep) return;
						var message = res && res.error && res.error.message ? String(res.error.message) : t("diff.failed");
						setRead({ phase: "error", error: message, value: null, worktree: null, index: null });
						return;
					}
					var value = res.value !== null && typeof res.value === "object" ? res.value : {};
					if (value.repo === false) {
						if (keep) return;
						setRead({ phase: "error", error: t("notRepo"), value: null, worktree: null, index: null });
						return;
					}
					if (keep && diffValueSignature(previous.value) === diffValueSignature(value)) return;
					setRead({
						phase: "ready",
						error: null,
						value: value,
						worktree: parseDiffSide(value.worktree),
						index: parseDiffSide(value.index)
					});
				}).catch(function (error) {
					if (seqRef.current !== mySeq) return;
					if (keep) return;
					setRead({
						phase: "error",
						error: error && error.message ? String(error.message) : t("diff.failed"),
						value: null,
						worktree: null,
						index: null
					});
				});
			}
			// `loadDiff` closes over the current props; a timer created by an older
			// render must call the newest one (and this render's `readLatest`).
			var loadLatest = React.useRef(null);
			loadLatest.current = loadDiff;

			// One effect owns the EXPLICIT read: it bumps the sequence, shows the
			// loading state, and only the newest answer is allowed to land (a stale
			// reply from a previously selected file must never be rendered).
			React.useEffect(function () {
				loadLatest.current(null);
			}, [cwd, file, origFile, changeVersion, nonce, store]);

			// One timer owns the SILENT read of the open file while the panel's
			// automatic refresh is on. It is irrelevant whether the status letters
			// moved: editing the same file keeps them, so only a byte comparison can
			// tell. Collapsing the panel unmounts this pane, which stops the timer.
			React.useEffect(function () {
				if (autoRefresh !== true || !cwd || !file) return undefined;
				var stopped = false;
				var timer = null;
				function schedule() {
					timer = setTimeout(tick, AUTO_REFRESH_PANEL_MS);
				}
				function tick() {
					if (stopped) return;
					var doc = typeof document !== "undefined" ? document : null;
					if (doc === null || doc.hidden !== true) loadLatest.current({ silent: true });
					schedule();
				}
				schedule();
				return function () {
					stopped = true;
					if (timer !== null) clearTimeout(timer);
				};
			}, [autoRefresh, cwd, file, origFile, store]);

			React.useEffect(function () {
				return function () {
					if (copiedTimer.current !== null) clearTimeout(copiedTimer.current);
				};
			}, []);

			if (!change || !cwd) return null;

			var worktree = read.worktree;
			var index = read.index;
			var autoScope = worktree !== null && worktree.empty === false ? "worktree" : "index";
			var side = scope === null ? autoScope : scope;
			var active = side === "index" ? index : worktree;
			var otherLabel = side === "index" ? t("diff.scope.worktree") : t("diff.scope.index");
			var pathText = change.path ? String(change.path) : String(change.file);

			function pickScope(kind) {
				setScope(kind);
				setShownRows(DIFF_RENDER_MAX);
				setScrollTop(0);
				if (scrollBox.current !== null) scrollBox.current.scrollTop = 0;
			}

			/**
			 * One side chip. A side with nothing in it stays visible — the pair has
			 * to read as a switch — but cannot be picked while it is the other chip.
			 */
			function scopeChip(kind) {
				var target = kind === "index" ? index : worktree;
				var isEmpty = target === null || target.empty === true;
				var isActive = side === kind;
				if (isEmpty && !isActive) {
					return h("button", {
						key: "scope-" + kind,
						type: "button",
						"data-dsh-git": "diff-scope-" + kind,
						"aria-pressed": false,
						style: Object.assign({}, S.scopeChip, { opacity: 0.45, cursor: "default" }),
						disabled: true,
						title: t("diff.empty")
					}, t("diff.scope." + kind));
				}
				return h("button", {
					key: "scope-" + kind,
					type: "button",
					"data-dsh-git": "diff-scope-" + kind,
					style: isActive ? S.scopeChipActive : S.scopeChip,
					title: t("diff.scope.title"),
					"aria-pressed": isActive,
					onClick: function () { pickScope(kind); }
				}, t("diff.scope." + kind));
			}

			function doCopy() {
				var text = active !== null && typeof active.text === "string" ? active.text : "";
				var clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
				if (text === "" || !clipboard || typeof clipboard.writeText !== "function") return;
				clipboard.writeText(text).then(function () {
					setCopied(true);
					if (copiedTimer.current !== null) clearTimeout(copiedTimer.current);
					copiedTimer.current = setTimeout(function () { setCopied(false); }, 1500);
				}).catch(function () {});
			}

			var headerChildren = [
				h("span", { key: "path", style: S.diffPath, title: String(change.file) }, shortText(pathText, 90)),
				h("span", { key: "status", style: S.statusTag }, t("status." + change.status))
			];
			if (read.phase === "ready" && active !== null && active.empty === false) {
				headerChildren.push(h("span", { key: "stat", style: S.meta }, "+" + active.additions + " −" + active.deletions));
			}
			headerChildren.push(h("button", {
				key: "close",
				type: "button",
				style: S.button,
				title: t("diff.close"),
				"aria-label": t("diff.close"),
				"data-dsh-git": "diff-close",
				onClick: onClose
			}, "×"));
			headerChildren.push(h("div", {
				key: "tools",
				style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", flexBasis: "100%", marginTop: 2 }
			}, [
				scopeChip("worktree"),
				scopeChip("index"),
				h("button", {
					key: "wrap",
					type: "button",
					"data-dsh-git": "diff-wrap",
					style: wrap === true ? S.scopeChipActive : S.scopeChip,
					title: t("diff.wrap"),
					"aria-pressed": wrap === true,
					onClick: function () {
						var next = !wrap;
						setWrap(next);
						writeStoredDiffWrap(next);
						setShownRows(DIFF_RENDER_MAX);
						setScrollTop(0);
						if (scrollBox.current !== null) scrollBox.current.scrollTop = 0;
					}
				}, t("diff.wrap")),
				h("button", {
					key: "copy",
					type: "button",
					"data-dsh-git": "diff-copy",
					style: S.scopeChip,
					title: t("diff.copy"),
					onClick: doCopy
				}, copied === true ? t("diff.copied") : t("diff.copy")),
				h("button", {
					key: "reload",
					type: "button",
					"data-dsh-git": "diff-reload",
					style: S.scopeChip,
					title: t("diff.refresh"),
					"aria-label": t("diff.refresh"),
					onClick: function () { setNonce(nonce + 1); }
				}, "↻")
			]));

			// Notices live OUTSIDE the scroll box: windowing maps scrollTop to a
			// row index by a fixed row height, and any content above the rows
			// (a notice card, a wrapping untracked banner) would shift that
			// mapping by an unmeasured amount.
			var noticeChildren = [];
			var rowChildren = [];
			if (read.phase === "loading") {
				noticeChildren.push(h("div", { key: "loading", style: S.diffNotice }, t("diff.loading")));
			} else if (read.phase === "error") {
				noticeChildren.push(h("div", { key: "error", style: Object.assign({}, S.diffNotice, S.outputError) }, shortText(read.error, 240)));
			} else if (active !== null) {
				var value = read.value !== null && typeof read.value === "object" ? read.value : {};
				if (value.untracked === true) {
					noticeChildren.push(h("div", { key: "untracked", style: S.diffNotice, "data-dsh-git": "diff-untracked" }, t("diff.untracked")));
				}
				if (typeof value.skipped === "number" && value.skipped > 0) {
					noticeChildren.push(h("div", { key: "skipped", style: S.diffNotice }, t("diff.skipped", { count: value.skipped })));
				}
				if (active.truncated === true) {
					noticeChildren.push(h("div", { key: "truncated", style: S.diffNotice }, t("diff.truncated")));
				}
				if (active.binary === true) {
					noticeChildren.push(h("div", { key: "binary", style: S.diffNotice, "data-dsh-git": "diff-binary" }, t("diff.binary")));
					// A directory holding several blobs is still "binary" as a
					// side, but the names are the only actionable part.
					if (active.binaryPaths.length > 1) {
						noticeChildren.push(h("div", {
							key: "binary-names",
							style: S.diffNotice,
							"data-dsh-git": "diff-binary-hidden",
							title: active.binaryPaths.join("\n")
						}, t("diff.binaryHidden", {
							count: active.binaryPaths.length,
							paths: active.binaryPaths.slice(0, 6).join("、") + (active.binaryPaths.length > 6 ? "…" : "")
						})));
					}
				} else {
					// A side that mixes text with blobs (an expanded untracked
					// directory): name what is hidden, then render the text hunks.
					if (active.binaryPaths.length > 0) {
						var shownPaths = active.binaryPaths.slice(0, 6);
						var morePaths = active.binaryPaths.length - shownPaths.length;
						noticeChildren.push(h("div", {
							key: "binary-hidden",
							style: S.diffNotice,
							"data-dsh-git": "diff-binary-hidden",
							title: active.binaryPaths.join("\n")
						}, t("diff.binaryHidden", {
							count: active.binaryPaths.length,
							paths: shownPaths.join("、") + (morePaths > 0 ? "…" : "")
						})));
					}
					if (active.empty === true) {
						noticeChildren.push(h("div", {
							key: "empty",
							style: S.diffNotice,
							"data-dsh-git": "diff-empty"
						}, t("diff.empty") + " · " + t("diff.emptyHint", { other: otherLabel })));
					} else {
						var rows = active.rows;
						var total = rows.length;
						var start = 0;
						var end = total;
						var topPad = 0;
						var bottomPad = 0;
						if (wrap !== true && total > DIFF_VIRTUAL_MIN_ROWS) {
							// Unwrapped: fixed row height → render the visible slice.
							var win = diffWindow(total, scrollTop, viewportH, DIFF_ROW_HEIGHT, DIFF_OVERSCAN);
							start = win.start;
							end = win.end;
							topPad = win.top;
							bottomPad = win.bottom;
						} else if (wrap === true && total > shownRows) {
							// Wrapped: no fixed height → page the rows instead.
							end = shownRows;
						}
						if (topPad > 0) {
							rowChildren.push(h("div", { key: "pad-top", "aria-hidden": "true", style: { flex: "none", height: topPad } }));
						}
						for (var i = start; i < end; i += 1) {
							rowChildren.push(diffRowView(rows[i], "r" + i, wrap === true));
						}
						if (bottomPad > 0) {
							rowChildren.push(h("div", { key: "pad-bottom", "aria-hidden": "true", style: { flex: "none", height: bottomPad } }));
						}
						if (wrap === true && end < total) {
							rowChildren.push(h("button", {
								key: "more",
								type: "button",
								"data-dsh-git": "diff-show-more",
								style: Object.assign({}, S.button, { margin: "8px 10px" }),
								onClick: function () { setShownRows(function (previous) { return previous + DIFF_RENDER_MAX; }); }
							}, t("diff.showMore", { count: Math.min(DIFF_RENDER_MAX, total - end) })));
						}
					}
				}
			}

			/**
			 * Keep the window in step with the scroll offset. Only the unwrapped
			 * view windows, so a wrapped diff does not re-render on scroll.
			 */
			function onDiffScroll(event) {
				if (wrap === true) return;
				var node = event && event.currentTarget ? event.currentTarget : null;
				if (node === null) return;
				if (scrollTop !== node.scrollTop) setScrollTop(node.scrollTop);
			}

			return h("div", { style: S.diffPane, "data-dsh-git": "diff" }, [
				h("div", { key: "head", style: S.diffHeader, "data-dsh-git": "diff-header" }, headerChildren),
				noticeChildren.length > 0
					? h("div", { key: "notices", "data-dsh-git": "diff-notices", style: { flex: "none" } }, noticeChildren)
					: null,
				h("div", { key: "scroll", ref: scrollBox, onScroll: onDiffScroll, style: S.diffScroll, "data-dsh-git": "diff-body" }, rowChildren)
			]);
		}

		/**
		 * Floating workbench entry (shell.overlay). Renders nothing while
		 * collapsed — the persistent status lives in the input.left pill, and
		 * this panel appears only when the user expands it from that pill.
		 * Follows the current session cwd.
		 */
		function GitFloatingPanel(props) {
			var store = props.store;
			var t = props.t || function (key, params) {
				return key + (params ? " " + JSON.stringify(params) : "");
			};
			var useSessions = props.useSessions;
			// useSessions is a selector hook (useSyncExternalStoreWithSelector):
			// the selector argument is REQUIRED — a bare useSessions() crashes
			// with "selector is not a function".
			var sessions = useSessions(function (s) { return s; });

			// NOTE: subscribe through the classic useState + useEffect pattern
			// instead of React.useSyncExternalStore, so this store's own
			// subscription is independent of whichever implementation the seed
			// ships. This is about keeping one dependency out of the path, not a
			// claim that the seeded build is broken: the framework's own
			// `useSessions` prop already goes through the renderer's
			// useSyncExternalStoreWithSelector, so an unusable seed would break
			// the session list before it broke this panel.
			var stateRef = React.useState(function () { return store.getSnapshot(); });
			var state = stateRef[0];
			var setState = stateRef[1];
			React.useEffect(function () {
				var unsubscribe = store.subscribe(function () {
					setState(store.getSnapshot());
				});
				return unsubscribe;
			}, [store]);

			// The session-scoped pill owns the session → cwd binding; this
			// root-scoped seat follows the shared store. dsh >= 0.1.6 no longer
			// carries `current` in the sessions list snapshot — it now selects
			// the current Session through the renderer's scope adapter, which a
			// root-scoped entry cannot read — so `state.sessionId` is the only
			// identity reachable from here.
			var cwd = state.cwd;
			var sessionId = state.sessionId;
			var currentSummary = sessionId !== null && sessions && sessions.byId ? sessions.byId[sessionId] : undefined;

			// The session's own model route, when one is recorded. Both projection
			// surfaces it can come from are handled by sessionModelRoute; a
			// missing route leaves generation to the host's first registered one.
			var sessionRoute = sessionModelRoute(currentSummary, sessions, sessionId);

			var messageRef = React.useState("");
			var message = messageRef[0];
			var setMessage = messageRef[1];
			// Draft basis. `staged` is the default because it is the only basis
			// whose content is what the commit below will actually record.
			var generateModeRef = React.useState("staged");
			var generateMode = generateModeRef[0];
			var setGenerateMode = generateModeRef[1];
			// Sections start OPEN: a Git panel that hides the user's own changes
			// behind a chevron is a panel that looks empty. Collapsing is the
			// explicit choice, and widening a long list past its preview is a
			// separate one (`…All`), so the chevron always tells the truth.
			var changesOpenRef = React.useState(true);
			var changesOpen = changesOpenRef[0];
			var setChangesOpen = changesOpenRef[1];
			var changesAllRef = React.useState(false);
			var changesAll = changesAllRef[0];
			var setChangesAll = changesAllRef[1];
			var logOpenRef = React.useState(true);
			var logOpen = logOpenRef[0];
			var setLogOpen = logOpenRef[1];
			var logAllRef = React.useState(false);
			var logAll = logAllRef[0];
			var setLogAll = logAllRef[1];
			// The stash card is folded by default: it is a shelf beside the main
			// workflow, and a 400px panel must not open with three lists.
			var stashOpenRef = React.useState(false);
			var stashOpen = stashOpenRef[0];
			var setStashOpen = stashOpenRef[1];
			// The change row whose discard is waiting for its second click. Keeping
			// it in component state is what makes the confirmation strip appear next
			// to the list the user clicked in, instead of as a modal.
			var pendingDiscardRef = React.useState(null);
			var pendingDiscard = pendingDiscardRef[0];
			var setPendingDiscard = pendingDiscardRef[1];
			// Amend mode for the commit card: the composer keeps the text, only the
			// target commit changes. `amendLoading` covers the one-shot HEAD message
			// read; `amendError` is shown inline (a failed read must not produce an
			// operation card, nothing was run).
			var amendOnRef = React.useState(false);
			var amendOn = amendOnRef[0];
			var setAmendOn = amendOnRef[1];
			var amendLoadingRef = React.useState(false);
			var amendLoading = amendLoadingRef[0];
			var setAmendLoading = amendLoadingRef[1];
			var amendErrorRef = React.useState(null);
			var amendError = amendErrorRef[0];
			var setAmendError = amendErrorRef[1];
			// Pre-amend pre-flight for a commit that a remote already has: the
			// answer arrives asynchronously, so the mode stays off until it is
			// confirmed there. `amendChecking` is its own flag (not amendLoading):
			// the warning path must not be mistaken for the HEAD-message read.
			var amendWarningRef = React.useState(null);
			var amendWarning = amendWarningRef[0];
			var setAmendWarning = amendWarningRef[1];
			var amendCheckingRef = React.useState(false);
			var amendChecking = amendCheckingRef[0];
			var setAmendChecking = amendCheckingRef[1];
			// Whether the last operation's git output is expanded. A new result
			// always starts collapsed: the summary line is the notification, the
			// raw output is opt-in.
			var outputOpenRef = React.useState(false);
			var outputOpen = outputOpenRef[0];
			var setOutputOpen = outputOpenRef[1];
			React.useEffect(function () {
				setOutputOpen(false);
			}, [state.lastResult]);

			// Whether the header's ⚙ popover is open. It lives in the STORE, not in
			// component state: the store already owns `panelOpen`, and closing the
			// panel has to take the popover down with it (the component keeps its
			// state while collapsed, since it renders null) — one owner, one rule.
			var settingsOpen = state.settingsOpen === true;
			function setSettingsOpen(open) { store.setSettingsOpen(open); }

			// Branch the user picked while the tree is dirty: the pre-check
			// shows a warning instead of switching immediately; the switch only
			// runs via the "switch anyway" button (or once the tree is clean).
			var pendingRef = React.useState(null);
			var pendingBranch = pendingRef[0];
			var setPendingBranch = pendingRef[1];

			// "New branch from…" form state: open flag, the new branch name
			// being typed, and the base branch explicitly picked by the user
			// (null = default to the current branch on first open).
			var newBranchOpenRef = React.useState(false);
			var newBranchOpen = newBranchOpenRef[0];
			var setNewBranchOpen = newBranchOpenRef[1];
			var newBranchNameRef = React.useState("");
			var newBranchName = newBranchNameRef[0];
			var setNewBranchName = newBranchNameRef[1];
			var newBranchBaseRef = React.useState(null);
			var newBranchBase = newBranchBaseRef[0];
			var setNewBranchBase = newBranchBaseRef[1];

			// ── draggable panel (header is the drag handle) ─────────────
			// Default: centered above the composer (S.panel). After the first
			// drag, switch to explicit left/top so the panel stays where the
			// user dropped it. Double-click the header to snap back.
			var panelRef = React.useRef(null);
			var dragPosRef = React.useState(null);
			var dragPos = dragPosRef[0];
			var setDragPos = dragPosRef[1];

			function onPanelHeaderMouseDown(event) {
				if (event.button !== undefined && event.button !== 0) return;
				var target = event.target;
				if (target && target.closest) {
					try { if (target.closest("button,select,input,textarea,a")) return; } catch (ignore) {}
				} else if (target && /^(BUTTON|SELECT|INPUT|TEXTAREA|A)$/.test(target.tagName || "")) {
					return;
				}
				var panelEl = panelRef.current;
				if (!panelEl || !panelEl.getBoundingClientRect) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var rect = panelEl.getBoundingClientRect();
				var startX = event.clientX;
				var startY = event.clientY;
				var baseLeft = rect.left;
				var baseTop = rect.top;
				if (event.preventDefault) event.preventDefault();
				function onMove(e) {
					var c = clampDragPos(
						baseLeft + (e.clientX - startX),
						baseTop + (e.clientY - startY),
						rect.width, rect.height
					);
					setDragPos(c);
				}
				function onUp() {
					doc.removeEventListener("mousemove", onMove);
					doc.removeEventListener("mouseup", onUp);
					try { doc.body.style.userSelect = ""; doc.body.style.cursor = ""; } catch (ignore2) {}
				}
				doc.addEventListener("mousemove", onMove);
				doc.addEventListener("mouseup", onUp);
				try { doc.body.style.userSelect = "none"; doc.body.style.cursor = "grabbing"; } catch (ignore3) {}
			}

			function onPanelHeaderTouchStart(event) {
				var touches = event.touches;
				if (!touches || touches.length !== 1) return;
				var target = event.target;
				if (target && target.closest) {
					try { if (target.closest("button,select,input,textarea,a")) return; } catch (ignore) {}
				}
				var panelEl = panelRef.current;
				if (!panelEl || !panelEl.getBoundingClientRect) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var rect = panelEl.getBoundingClientRect();
				var touch = touches[0];
				var startX = touch.clientX;
				var startY = touch.clientY;
				var baseLeft = rect.left;
				var baseTop = rect.top;
				function onMove(e) {
					var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
					if (!t) return;
					if (e.preventDefault) e.preventDefault();
					var c = clampDragPos(
						baseLeft + (t.clientX - startX),
						baseTop + (t.clientY - startY),
						rect.width, rect.height
					);
					setDragPos(c);
				}
				function onEnd() {
					doc.removeEventListener("touchmove", onMove);
					doc.removeEventListener("touchend", onEnd);
					doc.removeEventListener("touchcancel", onEnd);
				}
				doc.addEventListener("touchmove", onMove, { passive: false });
				doc.addEventListener("touchend", onEnd);
				doc.addEventListener("touchcancel", onEnd);
			}

			// ── diff viewer state ───────────────────────────────────────────
			// `selected` is the change the right-hand pane is showing (null = the
			// panel is the plain single-column workbench), `diffWidth` is that
			// pane's width, and the PANEL'S RIGHT EDGE is its handle.
			var selectedRef = React.useState(null);
			var selected = selectedRef[0];
			var setSelected = selectedRef[1];
			var diffWidthRef = React.useState(DIFF_DEFAULT_WIDTH);
			var diffWidth = diffWidthRef[0];
			var setDiffWidth = diffWidthRef[1];
			var resizeHoverRef = React.useState(false);
			var resizeHover = resizeHoverRef[0];
			var setResizeHover = resizeHoverRef[1];
			// Hand-picked height of the two-pane (diff) panel in px, or null for
			// the shared CSS default. Like the width it only changes when the user
			// drags the bottom edge, so a diff landing never moves the panel.
			var diffHeightRef = React.useState(null);
			var diffHeight = diffHeightRef[0];
			var setDiffHeight = diffHeightRef[1];
			var heightHoverRef = React.useState(false);
			var heightHover = heightHoverRef[0];
			var setHeightHover = heightHoverRef[1];

			/**
			 * Widen the pane only as far as the viewport allows.
			 * @param value - the wanted diff width.
			 * @param anchor - the left edge to grow from; defaults to the panel's
			 * current position, or to a symmetric margin while it is centred.
			 */
			function clampDiffWidth(value, anchor) {
				var vw = (typeof window !== "undefined" && window.innerWidth) || 1920;
				var pos = anchor !== undefined ? anchor : dragPos;
				var room = pos === null || pos === undefined ? vw - PANEL_MARGIN : vw - 12 - pos.left;
				var available = room - DIFF_LEFT_PANE_WIDTH - PANEL_BORDER_WIDTH;
				return Math.min(Math.max(DIFF_MIN_WIDTH, Math.round(value)), Math.max(DIFF_MIN_WIDTH, available));
			}

			/**
			 * Start a width drag on the panel's right edge.
			 *
			 * The panel is anchored to its CURRENT left edge first: while it is
			 * centred, widening it moves the right edge by half the growth, so a
			 * centred panel would lag behind the pointer by 2×. Anchoring makes the
			 * edge follow the mouse exactly, and leaves the panel where the user
			 * found it.
			 */
			function onPanelResizeMouseDown(event) {
				if (event.button !== undefined && event.button !== 0) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var el = panelRef.current;
				if (!el || !el.getBoundingClientRect) return;
				var rect = el.getBoundingClientRect();
				var anchor = { left: rect.left, top: rect.top };
				var startX = event.clientX;
				var base = diffWidth;
				if (event.preventDefault) event.preventDefault();
				setDragPos(anchor);
				function onMove(e) {
					setDiffWidth(clampDiffWidth(base + (e.clientX - startX), anchor));
				}
				function onUp() {
					doc.removeEventListener("mousemove", onMove);
					doc.removeEventListener("mouseup", onUp);
					try { doc.body.style.userSelect = ""; doc.body.style.cursor = ""; } catch (ignore) {}
				}
				doc.addEventListener("mousemove", onMove);
				doc.addEventListener("mouseup", onUp);
				try { doc.body.style.userSelect = "none"; doc.body.style.cursor = "col-resize"; } catch (ignore2) {}
			}

			function onPanelResizeTouchStart(event) {
				var touches = event.touches;
				if (!touches || touches.length !== 1) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var el = panelRef.current;
				if (!el || !el.getBoundingClientRect) return;
				var rect = el.getBoundingClientRect();
				var anchor = { left: rect.left, top: rect.top };
				var startX = touches[0].clientX;
				var base = diffWidth;
				setDragPos(anchor);
				function onMove(e) {
					var touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
					if (!touch) return;
					if (e.preventDefault) e.preventDefault();
					setDiffWidth(clampDiffWidth(base + (touch.clientX - startX), anchor));
				}
				function onEnd() {
					doc.removeEventListener("touchmove", onMove);
					doc.removeEventListener("touchend", onEnd);
					doc.removeEventListener("touchcancel", onEnd);
				}
				doc.addEventListener("touchmove", onMove, { passive: false });
				doc.addEventListener("touchend", onEnd);
				doc.addEventListener("touchcancel", onEnd);
			}

			/**
			 * Start a height drag on the panel's bottom edge.
			 *
			 * Mirror the width drag: anchor the panel to its CURRENT top/left
			 * first, so while it is centred/bottom-anchored the top edge stays
			 * put and the bottom edge follows the pointer 1:1. Only the height
			 * moves — the width is untouched — and `clampDiffHeight` keeps the
			 * bottom edge inside the viewport.
			 */
			function onPanelHeightResizeMouseDown(event) {
				if (event.button !== undefined && event.button !== 0) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var el = panelRef.current;
				if (!el || !el.getBoundingClientRect) return;
				var rect = el.getBoundingClientRect();
				var anchor = { left: rect.left, top: rect.top };
				var startY = event.clientY;
				var base = rect.height;
				if (event.preventDefault) event.preventDefault();
				setDragPos(anchor);
				function onMove(e) {
					setDiffHeight(clampDiffHeight(base + (e.clientY - startY), anchor.top));
				}
				function onUp() {
					doc.removeEventListener("mousemove", onMove);
					doc.removeEventListener("mouseup", onUp);
					try { doc.body.style.userSelect = ""; doc.body.style.cursor = ""; } catch (ignore) {}
				}
				doc.addEventListener("mousemove", onMove);
				doc.addEventListener("mouseup", onUp);
				try { doc.body.style.userSelect = "none"; doc.body.style.cursor = "row-resize"; } catch (ignore2) {}
			}

			function onPanelHeightResizeTouchStart(event) {
				var touches = event.touches;
				if (!touches || touches.length !== 1) return;
				var doc = (typeof document !== "undefined") ? document : null;
				if (!doc || !doc.addEventListener) return;
				var el = panelRef.current;
				if (!el || !el.getBoundingClientRect) return;
				var rect = el.getBoundingClientRect();
				var anchor = { left: rect.left, top: rect.top };
				var startY = touches[0].clientY;
				var base = rect.height;
				setDragPos(anchor);
				function onMove(e) {
					var touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
					if (!touch) return;
					if (e.preventDefault) e.preventDefault();
					setDiffHeight(clampDiffHeight(base + (touch.clientY - startY), anchor.top));
				}
				function onEnd() {
					doc.removeEventListener("touchmove", onMove);
					doc.removeEventListener("touchend", onEnd);
					doc.removeEventListener("touchcancel", onEnd);
				}
				doc.addEventListener("touchmove", onMove, { passive: false });
				doc.addEventListener("touchend", onEnd);
				doc.addEventListener("touchcancel", onEnd);
			}

			// A window that shrank can leave the pane wider/taller than the room
			// it has. A default height (null) keeps following the CSS expression.
			React.useEffect(function () {
				if (typeof window === "undefined" || !window.addEventListener) return undefined;
				function onResize() {
					setDiffWidth(function (current) { return clampDiffWidth(current); });
					setDiffHeight(function (current) {
						return current === null ? current : clampDiffHeight(current, dragPos === null ? 0 : dragPos.top);
					});
				}
				window.addEventListener("resize", onResize);
				return function () { window.removeEventListener("resize", onResize); };
			}, [dragPos]);

			// The viewer follows the session's workspace; keeping a selection across
			// a rebind would show another repository's file.
			React.useEffect(function () {
				setSelected(null);
			}, [cwd]);

			// The same rebind resets the transient modes of the workbench: a
			// pending discard and the amend switch belong to one workspace.
			React.useEffect(function () {
				setPendingDiscard(null);
				setAmendOn(false);
				setAmendError(null);
				setAmendLoading(false);
				setAmendWarning(null);
				setAmendChecking(false);
			}, [cwd]);

			// A pending discard must not outlive the row it points at: a commit, a
			// stash or a poll can remove the file, and confirming something that is
			// already clean is a confusing failure. Collapsing the panel drops it too
			// (the strip is not visible while collapsed).
			React.useEffect(function () {
				if (pendingDiscard === null) return;
				var stillListed = state.changes.some(function (change) {
					var candidateFile = change.file !== undefined ? change.file : change.path;
					var candidateOrig = change.origFile !== undefined ? change.origFile : null;
					return candidateFile === pendingDiscard.file && candidateOrig === pendingDiscard.origFile;
				});
				if (!stillListed) setPendingDiscard(null);
			}, [state.changes, pendingDiscard]);
			React.useEffect(function () {
				if (!state.panelOpen) setPendingDiscard(null);
			}, [state.panelOpen]);

			// The open file can disappear from the workbench on its own now that the
			// store polls: a commit from a terminal here, a `git checkout -- file`
			// there. Leaving the pane open on it would show a diff of something that
			// is no longer a change, so the pane closes (the panel returns to the
			// single-column workbench). A rename keeps the file listed, so its
			// `origFile` pair still matches.
			React.useEffect(function () {
				if (selected === null) return;
				var stillListed = state.changes.some(function (change) {
					var candidateFile = change.file !== undefined ? change.file : change.path;
					var candidateOrig = change.origFile !== undefined ? change.origFile : null;
					return candidateFile === selected.file && candidateOrig === selected.origFile;
				});
				if (!stillListed) setSelected(null);
			}, [state.changes, selected]);

			/**
			 * Select one change for the viewer. Clicking the file already showing
			 * closes the pane (the panel returns to its compact single column), and
			 * the first selection opens the full change list — the list is the
			 * viewer's navigation, so leaving it behind "show more" hides half the
			 * feature.
			 */
			function selectChange(change) {
				var file = change.file !== undefined ? change.file : change.path;
				var origFile = change.origFile !== undefined ? change.origFile : null;
				if (selected !== null && selected.file === file && selected.origFile === origFile) {
					setSelected(null);
					return;
				}
				setSelected({
					file: file,
					origFile: origFile,
					status: change.status,
					path: change.path !== undefined ? change.path : file,
					index: change.index,
					worktree: change.worktree
				});
				if (!changesOpen) setChangesOpen(true);
			}

			// Width follows what the panel is showing: the compact single column
			// while nothing is selected, and the two-pane width (workbench + diff)
			// once a file is open. Dragging the panel's right edge is what resizes
			// the diff, so the panel grows and shrinks with it. The height follows
			// the shared default until the bottom edge is dragged, then keeps the
			// user's value (`diffHeight`).
			var panelStyle = panelBoxStyle(selected, diffWidth, diffHeight);
			if (dragPos) {
				panelStyle = Object.assign(panelStyle, {
					left: dragPos.left,
					top: dragPos.top,
					bottom: "auto",
					transform: "none"
				});
			}
			// The settings popover lives inside the panel's own box, and the
			// single-column panel is content-sized: with a short body (the initial
			// loading line, an error, an empty repository) `overflow: hidden` would
			// clip it. 240px is the popover's own height plus the header band.
			if (settingsOpen && panelStyle.height === undefined) panelStyle.minHeight = 240;

			if (cwd === null) {
				// No Session bound (nothing to float over the input).
				return null;
			}

			var busy = state.busy;
			var busyLabel = busy ? t("busy." + busy) : null;

			// ── collapsed state: render nothing ─────────────────────────────
			// No floating bubble: the persistent status lives in the input.left
			// pill; this panel only appears when the user clicks that pill.
			if (!state.panelOpen) return null;

			// ── expanded panel ───────────────────────────────────────────────
			var header = h("div", {
				key: "header",
				style: S.header,
				onMouseDown: onPanelHeaderMouseDown,
				onTouchStart: onPanelHeaderTouchStart,
				onDoubleClick: function () { setDragPos(null); },
				title: "拖动移动面板（双击复位）",
				"data-dsh-git": "panel-drag"
			}, [
				h("span", { key: "title", style: S.title }, "⎇ " + t("panel.title")),
				h("span", { key: "cwd", style: S.cwdPath, title: cwd }, shortText(cwd, 80)),
				h("button", {
					key: "settings",
					type: "button",
					// The panel's own settings live behind this gear rather than in
					// the body: they configure how the panel writes (the commit
					// message's language), not what this repository contains.
					style: Object.assign({}, S.iconButton, settingsOpen ? S.iconButtonActive : null),
					onClick: function () { setSettingsOpen(!settingsOpen); },
					"aria-label": t("settings.aria"),
					"aria-expanded": settingsOpen === true ? "true" : "false",
					title: t("settings.aria"),
					"data-dsh-git": "settings"
				}, "⚙"),
				h("button", {
					key: "refresh",
					type: "button",
					// A re-read keeps the whole workbench on screen and reports itself
					// here instead of collapsing the body to a "loading" line and
					// snapping back — that flash was the jump.
					style: Object.assign({}, S.iconButton, busy !== null || state.refreshing ? S.buttonDisabled : null),
					disabled: busy !== null || state.refreshing === true,
					onClick: function () { store.refresh(state.cwd); },
					"aria-label": t("refresh.aria"),
					"aria-busy": state.refreshing === true ? "true" : "false",
					title: state.refreshing === true ? t("refresh.busy") : t("refresh.aria")
				}, state.refreshing === true ? "⋯" : "↻"),
				h("button", {
					key: "collapse",
					type: "button",
					style: S.iconButton,
					onClick: function () { store.setPanelOpen(false); },
					"aria-label": t("panel.collapse"),
					title: t("panel.collapse")
				}, "–")
			]);

			var bodyChildren = [];
			// Operation feedback sits at the very TOP of the body. A push banner is
			// several lines long, and at the bottom of a 400px panel it landed under
			// the change list and the log — below the fold on any repo with a few
			// files, which is exactly where nobody looks after clicking a button.
			if (state.lastResult) {
				bodyChildren.push(outputView(state.lastResult, t, outputOpen, function () { setOutputOpen(!outputOpen); }));
			}
			if (busy) {
				bodyChildren.push(h("div", { key: "busy", style: S.meta }, busyLabel));
			}
			if (state.phase === "loading" || state.phase === "idle") {
				bodyChildren.push(h("div", { key: "loading", style: S.meta }, t("loading")));
			} else if (state.phase === "error") {
				bodyChildren.push(h("div", { key: "error", style: { color: "var(--dsw-alias-state-error-primary, #ef4444)", fontSize: 12, lineHeight: "18px" } }, shortText(state.error, 240)));
			} else if (!state.repo) {
				bodyChildren.push(h("div", { key: "norepo", style: S.meta }, t("notRepo")));
			} else {
				// status line — the branch itself lives in the select right below,
				// so this row carries only what the select cannot say: pending
				// changes and how the branch sits against its upstream.
				var statusLine = [];
				var branchText = state.branch;
				if (!branchText && state.detached) {
					branchText = t("detached") + (state.oid ? " " + state.oid.slice(0, 7) : "");
				}
				if (state.detached) {
					statusLine.push(h("span", { key: "chip", style: S.chip, title: branchText }, branchText));
				}
				if (state.dirty > 0) {
					statusLine.push(h("span", { key: "dirty", style: S.dirty, title: t("dirty", { count: state.dirty }) }, "● " + t("dirty", { count: state.dirty })));
				} else {
					statusLine.push(h("span", { key: "clean", style: S.meta }, "✓ " + t("changes.none")));
				}
				if (state.ahead > 0 || state.behind > 0) {
					statusLine.push(h("span", { key: "ab", style: S.meta }, "↑" + state.ahead + " ↓" + state.behind));
				}
				if (state.upstream) {
					statusLine.push(h("span", { key: "up", style: S.meta, title: state.upstream }, shortText(state.upstream, 40)));
				}
				bodyChildren.push(h("div", { key: "status", style: S.row }, statusLine));

				// branch switcher — dirty-tree pre-check: selecting a branch while
				// the tree has uncommitted changes shows a warning instead of an
				// immediate switch; the user decides (commit/stash, or force).
				var selectChildren = [h("option", { key: "ph", value: "", disabled: true, style: OPTION_STYLE }, branchText || "—")];
				Array.prototype.push.apply(selectChildren, branchOptions(state, t));
				bodyChildren.push(h("div", { key: "branch", style: S.row }, [
					h("select", {
						key: "sel",
						style: S.select,
						value: state.branch || "",
						disabled: busy !== null,
						onChange: function (event) {
							var value = event.target.value;
							if (!value || value === state.branch) { setPendingBranch(null); return; }
							if (state.dirty > 0) { setPendingBranch(value); return; }
							store.act("checkout", function () { return store.verbs.checkout(state.cwd, value); }, function (res) { return checkoutResult(res, { branch: value }, t); }, { branch: value });
						},
						"aria-label": t("switch.aria")
					}, selectChildren),
					h("button", {
						key: "new",
						type: "button",
						style: Object.assign({}, S.button, busy !== null ? S.buttonDisabled : null),
						disabled: busy !== null,
						title: t("branch.newTitle"),
						"aria-label": t("branch.new"),
						onClick: function () {
							if (!newBranchOpen && (newBranchBase === null || newBranchBase === "")) {
								setNewBranchBase(state.branch || (state.local.length > 0 ? state.local[0].name : ""));
							}
							setNewBranchOpen(!newBranchOpen);
						}
					}, busy === "createBranch" ? t("busy.createBranch") : "＋ " + t("branch.new"))
				]));
				if (newBranchOpen) {
					var effectiveBase = newBranchBase || state.branch || "";
					var baseKids = baseOptions(state, t);
					bodyChildren.push(h("div", { key: "newbranch", style: S.row }, [
						h("input", {
							key: "name",
							type: "text",
							style: S.input,
							value: newBranchName,
							placeholder: t("newBranch.placeholder"),
							disabled: busy !== null,
							onChange: function (event) { setNewBranchName(event.target.value); },
							onKeyDown: function (event) {
								if (event.key === "Enter" && newBranchName.trim() !== "" && effectiveBase !== "" && busy === null) {
									doCreateBranch();
								}
							}
						}),
						h("select", {
							key: "base",
							style: S.select,
							value: effectiveBase,
							disabled: busy !== null,
							title: t("newBranch.base"),
							"aria-label": t("newBranch.base"),
							onChange: function (event) { setNewBranchBase(event.target.value); }
						}, baseKids)
					]));
					bodyChildren.push(h("div", { key: "newbranchact", style: S.row }, [
						h("button", {
							key: "create",
							type: "button",
							style: Object.assign({}, S.buttonPrimary, busy !== null || newBranchName.trim() === "" || effectiveBase === "" ? S.buttonDisabled : null),
							disabled: busy !== null || newBranchName.trim() === "" || effectiveBase === "",
							title: newBranchName.trim() === "" ? t("newBranch.empty") : undefined,
							onClick: doCreateBranch
						}, busy === "createBranch" ? t("busy.createBranch") : t("newBranch.create")),
						h("button", {
							key: "cancel",
							type: "button",
							style: S.button,
							disabled: busy !== null,
							onClick: function () { setNewBranchOpen(false); }
						}, t("newBranch.cancel"))
					]));

					function doCreateBranch() {
						var nameText = newBranchName.trim();
						var baseText = effectiveBase;
						if (nameText === "" || baseText === "" || busy !== null) return;
						setNewBranchName("");
						setNewBranchOpen(false);
						store.act("createBranch", function () { return store.verbs.createBranch(state.cwd, nameText, baseText); }, null, { branch: nameText });
					}
				}
				if (pendingBranch !== null && state.dirty > 0) {
					var samplePaths = state.changes.slice(0, 3).map(function (change) { return change.path; }).join("、");
					if (samplePaths === "") samplePaths = "…";
					if (samplePaths.length > 60) samplePaths = samplePaths.slice(0, 57) + "…";
					bodyChildren.push(h("div", { key: "dirtywarn", style: S.warn }, [
						h("span", { key: "txt", style: { flex: "1", minWidth: 0 } },
							t("switch.dirtyWarn", { count: state.dirty, paths: samplePaths })),
						h("button", {
							key: "force",
							type: "button",
							style: Object.assign({}, S.button, busy !== null ? S.buttonDisabled : null),
							disabled: busy !== null,
							onClick: function () {
								var target = pendingBranch;
								setPendingBranch(null);
								store.act("checkout", function () { return store.verbs.checkout(state.cwd, target); }, function (res) { return checkoutResult(res, { branch: target }, t); }, { branch: target });
							}
						}, busy === "checkout" ? t("busy.checkout") : t("switch.force"))
					]));
				}

				// network actions — three equal columns. Auto-width labels used to
				// give each button a different width for the same job, which is what
				// made this row read as a pile rather than a toolbar.
				//
				// The third button is one primary action with two modes (see
				// networkPrimary): commit-and-push while there is something to
				// commit, a plain push while commits are still unpushed — the state
				// a failed push leaves behind, so retrying is one click instead of
				// a terminal trip.
				var netPrimary = networkPrimary(state, message, amendOn);
				var netMode = netPrimary.action === "push" ? "push" : "commitPush";
				bodyChildren.push(h("div", { key: "net", style: S.row }, [
					h("button", {
						key: "fetch",
						type: "button",
						style: Object.assign({}, S.button, S.grow, busy !== null ? S.buttonDisabled : null),
						disabled: busy !== null,
						onClick: function () { store.act("fetch", function () { return store.verbs.fetch(state.cwd); }); }
					}, busy === "fetch" ? t("busy.fetch") : t("action.fetch")),
					h("button", {
						key: "pull",
						type: "button",
						style: Object.assign({}, S.button, S.grow, busy !== null ? S.buttonDisabled : null),
						disabled: busy !== null,
						onClick: function () { store.act("pull", function () { return store.verbs.pull(state.cwd); }); }
					}, busy === "pull" ? t("busy.pull") : t("action.pull")),
					h("button", {
						key: "netPrimary",
						type: "button",
						style: Object.assign({}, S.buttonPrimary, S.grow, busy !== null || netPrimary.action === null ? S.buttonDisabled : null),
						disabled: busy !== null || netPrimary.action === null,
						title: netPrimary.action === "push" ? t("action.push") : (netPrimary.reason ? t(netPrimary.reason) : undefined),
						onClick: netPrimary.action === "push" ? doPush : doCommitPush
					}, busy === netMode ? t("busy." + netMode) : t("action." + netMode))
				]));

				// commit flow, one card: stage all → draft basis + draft → message →
				// commit. Grouping it keeps the 400px column readable and puts the
				// primary action (提交) in the same surface as the text it sends.
				var noChanges = state.dirty === 0;
				// Drafting is the one optional capability: `status.generate` says
				// whether the host provides the `llm` service, so a host without it
				// gets a disabled button with a reason instead of a row that never
				// mounts (and a click that fails).
				var canGenerate = state.generateAvailable !== false;
				var commitChildren = [
					h("div", { key: "tools", style: S.rowTight }, [
						h("button", {
							key: "stage",
							type: "button",
							style: Object.assign({}, S.button, S.grow, busy !== null || noChanges ? S.buttonDisabled : null),
							disabled: busy !== null || noChanges,
							title: noChanges ? t("changes.none") : t("action.stage"),
							onClick: function () { store.act("stage", function () { return store.verbs.stage(state.cwd); }); }
						}, busy === "stage" ? t("busy.stage") : t("action.stage")),
						h("select", {
							key: "mode",
							style: Object.assign({}, S.select, S.grow, { maxWidth: "none" }),
							value: generateMode,
							disabled: busy !== null,
							title: t("generate.mode.title"),
							"aria-label": t("generate.mode.title"),
							onChange: function (event) { setGenerateMode(event.target.value); }
						}, [
							h("option", { key: "staged", value: "staged", style: OPTION_STYLE }, t("generate.mode.staged")),
							h("option", { key: "unstaged", value: "unstaged", style: OPTION_STYLE }, t("generate.mode.unstaged")),
							h("option", { key: "all", value: "all", style: OPTION_STYLE }, t("generate.mode.all"))
						]),
						h("button", {
							key: "generate",
							type: "button",
							"data-dsh-git": "generate",
							style: Object.assign({}, S.button, S.grow, busy !== null || noChanges || canGenerate !== true ? S.buttonDisabled : null),
							disabled: busy !== null || noChanges || canGenerate !== true,
							title: canGenerate !== true
								? t("generate.unavailable")
								: (noChanges ? t("changes.none") : t("action.generate")),
							onClick: doGenerate
						}, busy === "generate" ? t("busy.generate") : "✨ " + t("action.generate"))
					]),
					// Amend is a MODE of this card, not a second button: the composer
					// stays the one place the message lives. It sits UNDER the commit
					// button as a quiet folded line, because as a full-width button next
					// to "stage all" it was one misclick away from staging the tree.
					h("div", { key: "message", style: S.rowTight }, [
						h("textarea", {
							key: "msg",
							rows: 2,
							style: S.textarea,
							value: message,
							placeholder: t("commit.placeholder"),
							disabled: busy !== null,
							onChange: function (event) { setMessage(event.target.value); },
							// Enter inserts a newline (a message may have a body); the
							// explicit commit chord is Ctrl/Cmd+Enter.
							onKeyDown: function (event) {
								if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && message.trim() !== "" && busy === null) {
									event.preventDefault();
									doCommit();
								}
							}
						}),
						h("button", {
							key: "commit",
							type: "button",
							style: Object.assign({}, S.buttonPrimary, { alignSelf: "flex-end", padding: "0 14px" }, busy !== null || message.trim() === "" ? S.buttonDisabled : null),
							disabled: busy !== null || message.trim() === "",
							title: message.trim() === "" ? t("commit.empty") : undefined,
							onClick: doCommit
						}, busy === (amendOn ? "amend" : "commit")
							? t("busy." + (amendOn ? "amend" : "commit"))
							: t("action." + (amendOn ? "amend" : "commit")))
					]),
					amendView({
						on: amendOn,
						loading: amendLoading === true || amendChecking === true,
						error: amendError,
						warning: amendWarning,
						onToggle: toggleAmend,
						onLoad: loadHeadMessage,
						onConfirm: confirmAmend,
						onCancel: cancelAmend
					}, t)
				];
				if (canGenerate !== true) {
					commitChildren.push(h("div", {
						key: "generate-hint",
						style: S.meta,
						"data-dsh-git": "generate-unavailable"
					}, t("generate.unavailable")));
				}
				bodyChildren.push(h("div", { key: "commitCard", style: S.card }, commitChildren));

				function doCommit() {
					var text = message.trim();
					if (text === "" || busy !== null) return;
					var amending = amendOn === true;
					setMessage("");
					if (amending) {
						// Leaving the mode on would make the NEXT commit an amend too:
						// one click, one rewritten commit.
						setAmendOn(false);
						setAmendError(null);
					}
					store.act(amending ? "amend" : "commit", function () {
						return store.verbs.commit(state.cwd, text, amending);
					});
				}

				/**
				 * Toggle amend mode. Turning it ON is a two-step flow: the host is
				 * asked first whether HEAD already exists on a remote — rewriting a
				 * published commit makes the next push a force push, which this
				 * plugin never does — and a published answer asks for confirmation
				 * instead of entering the mode. Turning it off, or confirming, is one
				 * step; an empty composer gets HEAD's message.
				 */
				function toggleAmend() {
					if (busy !== null || amendLoading === true || amendChecking === true) return;
					if (amendOn === true) {
						setAmendOn(false);
						setAmendError(null);
						setAmendWarning(null);
						return;
					}
					if (amendWarning !== null) {
						// A second click on the folded line withdraws the question.
						setAmendWarning(null);
						return;
					}
					if (state.cwd === null) return;
					var cwd = state.cwd;
					setAmendChecking(true);
					setAmendError(null);
					setAmendWarning(null);
					store.verbs.amendCheck(cwd).then(function (res) {
						// The store is the authority on the current workspace.
						if (store.getSnapshot().cwd !== cwd) return;
						if (res && res.ok === true && res.value && res.value.pushed === true) {
							setAmendWarning({
								refs: Array.isArray(res.value.refs) ? res.value.refs : [],
								upstream: typeof res.value.upstream === "string" ? res.value.upstream : null
							});
							return;
						}
						enterAmend();
					}).catch(function () {
						// A failed check must not block a rare action: the host still
						// never force-pushes, so the worst case is the warning the
						// check would have produced.
						if (store.getSnapshot().cwd === cwd) enterAmend();
					}).then(function () {
						if (store.getSnapshot().cwd === cwd) setAmendChecking(false);
					});
				}

				/** Enter amend mode and pre-fill HEAD's message into an empty composer. */
				function enterAmend() {
					setAmendOn(true);
					setAmendError(null);
					setAmendWarning(null);
					if (message.trim() === "") loadHeadMessage();
				}

				/** "Amend anyway": the commit is published and the user accepted the force push. */
				function confirmAmend() {
					if (busy !== null || amendLoading === true) return;
					enterAmend();
				}

				/** Dismiss the pre-amend warning without entering the mode. */
				function cancelAmend() {
					setAmendWarning(null);
				}

				/** Read HEAD's message into the composer (the amend row's ↻ button). */
				function loadHeadMessage() {
					if (state.cwd === null || amendLoading === true) return;
					var cwd = state.cwd;
					setAmendLoading(true);
					setAmendError(null);
					store.verbs.headMessage(cwd).then(function (res) {
						// The store is the authority on the current workspace: this reply
						// must not land in another repository's composer.
						if (store.getSnapshot().cwd !== cwd) return;
						if (res && res.ok === true && res.value && typeof res.value.message === "string") {
							setMessage(res.value.message);
							return;
						}
						setAmendError(t("amend.noCommit"));
					}).catch(function () {
						setAmendError(t("amend.noCommit"));
					}).then(function () {
						setAmendLoading(false);
					});
				}

				/** Fold the tracked changes into a stash entry (see stashDraft). */
				function doStash() {
					if (busy !== null || !stashable(state)) return;
					store.act("stash", function () {
						return store.verbs.stash(state.cwd, stashDraft(state).message, false);
					});
				}

				/** Restore one stash entry; a conflict is worded separately. */
				function doStashPop(ref) {
					if (busy !== null) return;
					store.act("stashPop", function () { return store.verbs.stashPop(state.cwd, ref); }, describeStashPop, { ref: ref });
				}

				/**
				 * Wording for a stash pop. A conflict is NOT a plain failure: git has
				 * kept the entry and left the conflict in the working tree, so the
				 * sentence has to say both, or the user thinks the stash is gone.
				 */
				function describeStashPop(res) {
					var details = res && res.error && res.error.details ? res.error.details : {};
					if (details.code === "stash-conflict") {
						var raw = res && res.error && res.error.message ? String(res.error.message).trim() : "";
						return { kind: "error", action: "stashPop", params: null, text: t("stash.conflict"), detail: raw };
					}
					if (details.code === "stash-blocked") {
						var blockedRaw = res && res.error && res.error.message ? String(res.error.message).trim() : "";
						return { kind: "error", action: "stashPop", params: null, text: t("stash.blocked"), detail: blockedRaw };
					}
					return summarizeResult("stashPop", res);
				}

				/** Confirm the pending single-path discard. */
				function doDiscard() {
					var target = pendingDiscard;
					if (target === null || busy !== null) return;
					setPendingDiscard(null);
					store.act("discard", function () {
						return store.verbs.discard(state.cwd, target.file, target.origFile);
					}, null, { path: target.path });
				}

				/**
				 * Push the commits the branch has that its upstream does not.
				 *
				 * This is the retry path a failed commit-and-push needs: nothing
				 * is staged or committed here, so it is safe to press with a clean
				 * tree, and the host sets the upstream up when the branch has none
				 * (that is why a first push of a new branch also works).
				 */
				function doPush() {
					if (busy !== null) return;
					store.act("push", function () {
						return store.verbs.push(state.cwd, state.sessionId === null ? undefined : state.sessionId);
					});
				}

				/**
				 * One-click "commit and push": stage everything, commit with the
				 * composer's message, then push. The commit card keeps its plain
				 * Commit button, which still never stages implicitly.
				 */
				function doCommitPush() {
					var text = message.trim();
					if (text === "" || busy !== null || state.dirty === 0) return;
					var cwd = state.cwd;
					var sessionId = state.sessionId === null ? undefined : state.sessionId;
					setMessage("");
					store.act("commitPush", function () {
						return store.verbs.stage(cwd).then(function (staged) {
							if (!staged || staged.ok !== true) return staged;
							return store.verbs.commit(cwd, text).then(function (committed) {
								if (!committed || committed.ok !== true) return committed;
								return store.verbs.push(cwd, sessionId).then(function (pushed) {
									// The commit already landed when the push fails; tag it so
									// the summary does not read as "the commit failed too".
									if (pushed && pushed.ok !== true) {
										var reason = pushed.error && pushed.error.message ? String(pushed.error.message) : "";
										return {
											ok: false,
											committed: true,
											error: { code: "internal", message: reason, details: pushed.error && pushed.error.details ? pushed.error.details : {} }
										};
									}
									return pushed;
								});
							});
						});
					}, describeCommitPush);
				}

				/** Wording for the composite action (see doCommitPush). */
				function describeCommitPush(res) {
					if (res && res.committed === true) {
						var raw = res.error && res.error.message ? String(res.error.message).trim() : "";
						return { kind: "error", action: "commitPush", params: null, text: t("output.commitPushCommittedNotPushed"), detail: raw };
					}
					return summarizeResult("commitPush", res);
				}

				/**
				 * Word one generation outcome. The host reports a stable code in
				 * `error.details.code`; known codes get a localized sentence and
				 * anything unrecognized falls through to the host's own message.
				 */
				function describeGenerate(res) {
					if (res && res.ok === true) {
						return { kind: "ok", text: t("generate.done") };
					}
					var details = res && res.error && res.error.details ? res.error.details : {};
					var known = {
						"llm-unavailable": t("generate.unavailable"),
						"no-changes": details.mode === "staged" ? t("generate.noStaged") : t("generate.noChanges"),
						"no-provider": t("generate.noProvider"),
						"no-model": t("generate.noModel"),
						"llm-empty": t("generate.empty"),
						"llm-truncated": t("generate.truncated"),
						"cancelled": t("generate.cancelled")
					};
					var text = known[details.code];
					if (text === undefined) {
						// Unknown code (a transport failure, a provider rejection,
						// …): lead with the localized sentence, keep the host's
						// own words as the diagnosis, and name the route that
						// failed — "which provider is broken" is the actionable
						// part when a gateway refuses the call.
						var detail = res && res.error && res.error.message ? String(res.error.message) : "";
						var failedRoute = details.provider && details.model
							? { provider: details.provider, model: details.model }
							: null;
						if (detail === "") {
							text = t("generate.failed");
						} else if (failedRoute !== null) {
							text = t("generate.failedRoute", {
								message: shortText(detail, 160),
								provider: failedRoute.provider,
								model: failedRoute.model
							});
						} else {
							text = t("generate.failedDetail", { message: shortText(detail, 160) });
						}
					}
					return { kind: "error", text: text };
				}

				function doGenerate() {
					if (busy !== null) return;
					var route = sessionRoute;
					store.act("generate", function () {
						return store.verbs.generateMessage(
							state.cwd,
							generateMode,
							route ? route.provider : undefined,
							route ? route.model : undefined,
							state.sessionId === null ? undefined : state.sessionId,
							// The forced output language from the settings popover;
							// undefined ("auto", or an empty custom field) lets the
							// model follow the repository instead.
							store.languageDirective()
						);
					}, describeGenerate).then(function (res) {
						if (res && res.ok === true && res.value && res.value.message) {
							setMessage(String(res.value.message));
						}
					});
				}

				// A pending discard gets its confirmation strip right before the list
				// it was clicked in (the same inline pattern as the dirty-tree branch
				// switch): no modal, and cancelling is the other button in the strip.
				if (pendingDiscard !== null) {
					bodyChildren.push(discardConfirmView({
						path: pendingDiscard.path,
						clean: pendingDiscard.clean === true,
						busy: busy !== null,
						onApply: doDiscard,
						onCancel: function () { setPendingDiscard(null); }
					}, t));
				}

				// changes (one row per file) — the diff viewer's navigation:
				// clicking a row opens that file's diff on the right. The chip
				// trails the path so paths line up in one column and the eye can
				// scan them; the status only has to say which kind of change it is.
				//
				// The ✕ at the end is the DISCARD control. It stops the click from
				// reaching the row (which would open the diff) and only asks for
				// confirmation; a conflicted row gets no control at all, because
				// resolving a merge state is not a one-click throwaway here.
				var changesRows = state.changes.map(function (change, index) {
					var file = change.file !== undefined ? change.file : change.path;
					var origFile = change.origFile !== undefined ? change.origFile : null;
					var isActive = selected !== null && selected.file === file && selected.origFile === origFile;
					var intent = discardIntent(change);
					var rowChildren = [
						h("span", { key: "path", style: S.changePath }, change.path),
						h("span", { key: "tag", style: changeTagStyle(change.status) }, t("status." + change.status))
					];
					if (!intent.refuse) {
						rowChildren.push(h("button", {
							key: "discard",
							type: "button",
							"data-dsh-git": "change-discard",
							style: Object.assign({}, S.changeDiscard, busy !== null ? { opacity: 0.35, cursor: "default" } : null),
							disabled: busy !== null,
							title: t("discard.aria") + ": " + change.path,
							"aria-label": t("discard.aria") + ": " + change.path,
							onClick: function (event) {
								if (event.stopPropagation) event.stopPropagation();
								setPendingDiscard({ file: file, origFile: origFile, path: change.path, clean: intent.clean === true });
							},
							onKeyDown: function (event) { if (event.stopPropagation) event.stopPropagation(); }
						}, "✕"));
					}
					return h("div", {
						key: index,
						style: isActive ? S.changeRowActive : S.changeRow,
						role: "button",
						tabIndex: 0,
						title: change.path,
						"aria-label": t("diff.open") + " " + change.path,
						"data-dsh-git": "change-row",
						"data-active": isActive === true ? "true" : "false",
						onClick: function () { selectChange(change); },
						onKeyDown: function (event) {
							if (event.key === "Enter" || event.key === " ") {
								if (event.preventDefault) event.preventDefault();
								selectChange(change);
							}
						}
					}, rowChildren);
				});
				bodyChildren.push(sectionView({
					hook: "changes",
					label: t("changes.title"),
					count: state.changes.length,
					open: changesOpen,
					all: changesAll,
					cap: CHANGES_PREVIEW,
					empty: "✓ " + t("changes.none"),
					rows: changesRows,
					onToggle: function () { setChangesOpen(!changesOpen); },
					onMore: function () { setChangesAll(!changesAll); }
				}, t));

				// stash shelf — folded by default, with its own "stash" action in the
				// title row. The list rides on the status read, so an entry created in
				// a terminal shows up without another request.
				var stashRows = state.stashes.map(function (entry, index) {
					var ref = entry && typeof entry.ref === "string" ? entry.ref : "";
					var subject = entry && typeof entry.subject === "string" ? entry.subject : "";
					return h("div", { key: index, style: S.stashRow, title: subject }, [
						h("span", { key: "ref", style: S.stashRef }, ref),
						h("span", { key: "subject", style: S.stashSubject }, shortText(subject, 120)),
						h("button", {
							key: "pop",
							type: "button",
							"data-dsh-git": "stash-pop",
							style: Object.assign({}, S.button, S.stashPop, busy !== null ? S.buttonDisabled : null),
							disabled: busy !== null,
							title: t("stash.popTitle"),
							onClick: function () { doStashPop(ref); }
						}, busy === "stashPop" ? t("busy.stashPop") : t("stash.pop"))
					]);
				});
				bodyChildren.push(sectionView({
					hook: "stash",
					label: t("stash.title"),
					count: state.stashes.length,
					open: stashOpen,
					all: true,
					cap: STASH_PREVIEW,
					empty: t("stash.empty"),
					rows: stashRows,
					onToggle: function () { setStashOpen(!stashOpen); },
					onMore: function () {},
					actions: [h("button", {
						key: "push",
						type: "button",
						"data-dsh-git": "stash-push",
						style: Object.assign({}, S.button, busy !== null || !stashable(state) ? S.buttonDisabled : null),
						disabled: busy !== null || !stashable(state),
						title: !stashable(state) ? t("stash.pushTitle") : t("action.stash"),
						onClick: doStash
					}, busy === "stash" ? t("busy.stash") : t("stash.push"))]
				}, t));

				// recent commits — same card, one row per commit
				var logRows = state.commits.map(function (commit, index) {
					return h("div", { key: index, style: S.logRow, title: commit.subject }, [
						h("span", { key: "sha", style: S.logSha }, commit.sha),
						h("span", { key: "subj", style: S.logSubject }, commit.subject)
					]);
				});
				bodyChildren.push(sectionView({
					hook: "log",
					label: t("log.title"),
					count: state.commits.length,
					open: logOpen,
					all: logAll,
					cap: LOG_PREVIEW,
					empty: t("log.none"),
					rows: logRows,
					onToggle: function () { setLogOpen(!logOpen); },
					onMore: function () { setLogAll(!logAll); }
				}, t));
			}

			// The pane's state chip follows the CURRENT status of the file, not the
			// one captured when it was clicked: staging or committing moves a file
			// between the list's labels while the pane stays open on it.
			var liveSelection = selected;
			if (selected !== null) {
				for (var ci = 0; ci < state.changes.length; ci += 1) {
					var candidate = state.changes[ci];
					var candidateFile = candidate.file !== undefined ? candidate.file : candidate.path;
					var candidateOrig = candidate.origFile !== undefined ? candidate.origFile : null;
					if (candidateFile === selected.file && candidateOrig === selected.origFile) {
						liveSelection = Object.assign({}, selected, { status: candidate.status, path: candidate.path });
						break;
					}
				}
			}

			// Everything the OPEN FILE's diff depends on, as one comparable string:
			// a commit moves the oid (the baseline of the patch), staging moves the
			// per-file index letters (` M` → `M `) while the dirty count stays put,
			// and a rename changes the pair. Deliberately NOT the whole repository's
			// version: with the store polling, one unrelated file changing would
			// otherwise reload this diff every few seconds and reset its scroll.
			var changeVersion = liveSelection === null ? "" : [
				state.cwd,
				state.oid,
				liveSelection.status,
				liveSelection.index,
				liveSelection.worktree,
				liveSelection.file,
				liveSelection.origFile,
				liveSelection.path
			].join("|");

			var body = selected === null
				? h("div", { key: "body", style: S.body }, bodyChildren)
				: h("div", { key: "body", style: S.bodySplit }, [
					h("div", { key: "workbench", style: S.leftPane, "data-dsh-git": "panel-left" }, bodyChildren),
					h(GitDiffPane, {
						// Keyed by file so a new selection starts with fresh view state
						// (side choice, "show all") instead of inheriting the previous
						// file's. Wrapping is a stored preference and survives this.
						key: "diff:" + selected.file + "\u0000" + (selected.origFile === null || selected.origFile === undefined ? "" : selected.origFile),
						store: store,
						t: t,
						cwd: state.cwd,
						change: liveSelection,
						changeVersion: changeVersion,
						autoRefresh: state.autoRefresh !== false,
						onClose: function () { setSelected(null); }
					})
				]);

			// The diff's width handle IS the panel's right edge: dragging it widens
			// the panel (the workbench keeps its width) and the diff takes the rest.
			// It runs down to the bottom grip but sits under the header, so the
			// header's own drag and its buttons keep the pointer in that band.
			var resizeHandle = selected === null ? null : h("div", {
				key: "resize",
				"data-dsh-git": "panel-resize",
				style: resizeHover === true ? Object.assign({}, S.resizeHandle, S.resizeHandleActive) : S.resizeHandle,
				role: "separator",
				"aria-orientation": "vertical",
				"aria-label": t("diff.resize"),
				title: t("diff.resize"),
				onMouseDown: onPanelResizeMouseDown,
				onTouchStart: onPanelResizeTouchStart,
				onDoubleClick: function () { setDiffWidth(clampDiffWidth(DIFF_DEFAULT_WIDTH)); },
				onMouseEnter: function () { setResizeHover(true); },
				onMouseLeave: function () { setResizeHover(false); }
			});

			// The height handle is the panel's bottom edge (only in the two-pane
			// view). It sits after the width handle, so the bottom-right corner
			// counts as height: width is still grabbed anywhere higher on the edge.
			var resizeHeightHandle = selected === null ? null : h("div", {
				key: "resize-height",
				"data-dsh-git": "panel-resize-height",
				style: heightHover === true ? Object.assign({}, S.resizeHeightHandle, S.resizeHandleActive) : S.resizeHeightHandle,
				role: "separator",
				"aria-orientation": "horizontal",
				"aria-label": t("diff.resizeHeight"),
				title: t("diff.resizeHeight"),
				onMouseDown: onPanelHeightResizeMouseDown,
				onTouchStart: onPanelHeightResizeTouchStart,
				onDoubleClick: function () { setDiffHeight(null); },
				onMouseEnter: function () { setHeightHover(true); },
				onMouseLeave: function () { setHeightHover(false); }
			});

			// The settings popover and its click catcher sit ABOVE the body in the
			// panel's own box: the backdrop closes the popover on any click that is
			// not on the popover itself, which is what makes dismissal work without
			// a document-level listener (SSR runs no effects, so a listener would
			// also be untestable).
			var settingsLayer = settingsOpen ? [
				h("div", {
					key: "settings-backdrop",
					style: S.settingsBackdrop,
					onClick: function () { setSettingsOpen(false); },
					"data-dsh-git": "settings-backdrop"
				}),
				settingsView({
					t: t,
					language: state.generateLanguage,
					customText: state.generateLanguageText,
					autoRefresh: state.autoRefresh !== false,
					onLanguage: function (value) { store.setGenerateLanguage(value, state.generateLanguageText); },
					onCustomText: function (value) { store.setGenerateLanguage(LANGUAGE_CUSTOM_ID, value); },
					onAutoRefresh: function (value) { store.setAutoRefresh(value); },
					onClose: function () { setSettingsOpen(false); }
				})
			] : [];

			return h("div", { "data-dsh-git": "panel", style: panelStyle, ref: panelRef }, [header].concat(settingsLayer, [body, resizeHandle, resizeHeightHandle]));
		}

		/**
		 * Input-dock pill (conversation.input.dock): a compact status capsule,
		 * left-aligned above the composer card (textarea top-left); clicking
		 * toggles the workbench panel. Reads the same store, so it stays in
		 * sync with the panel and with session switches.
		 */
		function GitDockLine(props) {
			var store = props.store;
			var t = props.t || function (key, params) {
				return key + (params ? " " + JSON.stringify(params) : "");
			};
			// This seat is session-scoped, so the framework hands it the current
			// Session identity; that `sessionId` is the one thing a root-scoped
			// seat (the panel) cannot read for itself under dsh >= 0.1.6.
			var sessionId = props.sessionId;
			var useSessions = props.useSessions;
			// useSessions is a selector hook (useSyncExternalStoreWithSelector):
			// the selector argument is REQUIRED — a bare useSessions() crashes
			// with "selector is not a function".
			var sessions = useSessions(function (s) { return s; });
			var summary = sessionId !== undefined && sessions && sessions.byId ? sessions.byId[sessionId] : undefined;
			var cwd = summary ? summary.cwd : undefined;

			// Embedded Conversations (a right-sidebar chat tab) carry their own
			// Session binding; only the main-view seat may drive the shared
			// workbench, or a subagent chat would pull the panel's repo out from
			// under the Session the user is looking at. `retainedBy.mainView` is
			// the same signal ui-session derives the current Session from; when
			// the snapshot does not carry it (an older host) the seat binds
			// anyway, so the pill never disappears for want of a count.
			var mainView = summary === undefined || summary.retainedBy === undefined || summary.retainedBy === null
				? true
				: (summary.retainedBy.mainView || 0) > 0;

			// Classic subscription pattern (see GitFloatingPanel's note: keep this
			// store independent of the seed's useSyncExternalStore build).
			var stateRef = React.useState(function () { return store.getSnapshot(); });
			var state = stateRef[0];
			var setState = stateRef[1];
			React.useEffect(function () {
				var unsubscribe = store.subscribe(function () {
					setState(store.getSnapshot());
				});
				return unsubscribe;
			}, [store]);

			// The pill owns the store's session binding: it is the only seat that
			// knows the current Session's identity and workspace directory.
			React.useEffect(function () {
				if (!mainView) return;
				store.bindSession(sessionId, cwd);
			}, [sessionId, cwd, mainView, store]);

			if (!cwd || !mainView || state.sessionId !== sessionId) return null;

			var text;
			if (state.phase === "loading" || state.phase === "idle") {
				text = "⎇ " + t("loading");
			} else if (state.phase === "error" || !state.repo) {
				text = "⎇ " + t("notRepo");
			} else {
				var branchText = state.branch;
				if (!branchText && state.detached) {
					branchText = t("detached") + (state.oid ? " " + state.oid.slice(0, 7) : "");
				}
				text = "⎇ " + (branchText || "—");
				if (state.dirty > 0) text += " ●" + state.dirty;
				if (state.ahead > 0 || state.behind > 0) text += " ↑" + state.ahead + " ↓" + state.behind;
			}

			// Left-aligned compact pill in the row band ABOVE the composer card
			// (conversation.input.dock). The row box is capped at the composer
			// card's own width and centered — the same way ui-conversation's own
			// dock occupant (QueueDock) aligns itself — so the pill hugs the
			// textarea's top-left corner instead of floating at the conversation
			// column's edge. `--dsh-composer-card-max-width` is ui-conversation's
			// internal variable (no published contract, and 0.1.7 added a second
			// value for the embedded body); the 778px fallback keeps this row sane
			// if it is ever renamed.
			return h("div", {
				style: {
					boxSizing: "border-box",
					display: "flex",
					justifyContent: "flex-start",
					width: "100%",
					maxWidth: "var(--dsh-composer-card-max-width, 778px)",
					margin: "2px auto"
				},
				"data-dsh-git": "dock-row"
			}, h("button", {
				type: "button",
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					maxWidth: 220,
					padding: "1px 10px",
					borderRadius: 999,
					border: "1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.25))",
					background: "var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.12))",
					color: "var(--dsw-alias-label-secondary, #c8ccd2)",
					font: "inherit",
					fontSize: 12,
					lineHeight: "20px",
					cursor: "pointer",
					whiteSpace: "nowrap",
					overflow: "hidden",
					textOverflow: "ellipsis",
					userSelect: "none"
				},
				"data-dsh-git": "dock",
				title: cwd,
				"aria-label": t("dock.aria"),
				onClick: function () { store.setPanelOpen(!state.panelOpen); }
			}, text));
		}

		/**
		 * Client plugin body.
		 * @param ctx - client root context (slots, connection, locale).
		 */
		function apply(ctx) {
			ctx.effect(function () {
				return ctx.locale.register(NS, { zh: zh, en: en });
			}, "dsh-git: dictionaries");

			var store = createGitStore(ctx);

			// The automatic reader is started exactly once, here, and disposed with
			// the plugin row. A timer per seat would double every poll; the store is
			// the one place both seats share. In a DOM-less run (SSR tests) this is
			// a no-op.
			ctx.effect(function () {
				return store.startAutoRefresh();
			}, "dsh-git: auto-refresh");

			ctx.slots.inject("shell.overlay", function () {
				return ctx.slots.register({
					name: "shell.overlay",
					id: "dsh-git-panel",
					order: 10,
					locale: NS,
					inject: function () {
						return { store: store };
					}
				}, GitFloatingPanel);
			});

			ctx.slots.inject("conversation.input.dock", function () {
				return ctx.slots.register({
					name: "conversation.input.dock",
					id: "dsh-git-pill",
					order: 20,
					locale: NS,
					inject: function (sessionId) {
						return { store: store };
					}
				}, GitDockLine);
			});
		}

		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		// Test-only surface: the module-loader contract reads `apply`, `inject`,
		// and `name` and ignores everything else, while the render test needs the
		// diff parser and one row renderer without a browser (SSR runs no effects,
		// so the pane's own reads cannot be driven from a static render).
		exports.__internals = {
			parseUnifiedDiff: parseUnifiedDiff,
			parseDiffSide: parseDiffSide,
			diffRowView: diffRowView,
			diffWindow: diffWindow,
			GitDiffPane: GitDiffPane,
			DIFF_ROW: DIFF_ROW,
			stripAnsiEscapes: stripAnsiEscapes,
			outputView: outputView,
			checkoutResult: checkoutResult,
			branchOptions: branchOptions,
			baseOptions: baseOptions,
			settingsView: settingsView,
			LANGUAGE_PRESETS: LANGUAGE_PRESETS,
			LANGUAGE_CUSTOM_ID: LANGUAGE_CUSTOM_ID,
			LANGUAGE_STORAGE_KEY: LANGUAGE_STORAGE_KEY,
			sectionView: sectionView,
			changeTagStyle: changeTagStyle,
			panelBoxStyle: panelBoxStyle,
			// Dragging: the clamp and the window drag band it must keep clear, so
			// the render test can prove a panel dropped at the top stays clickable.
			panelTopInset: panelTopInset,
			clampDragPos: clampDragPos,
			DIFF_PANEL_HEIGHT: DIFF_PANEL_HEIGHT,
			// Height: the hand-resized diff panel is clamped to the viewport by
			// this pure helper; wrapping is a stored reading preference.
			clampDiffHeight: clampDiffHeight,
			DIFF_MIN_HEIGHT: DIFF_MIN_HEIGHT,
			PANEL_BOTTOM_GAP: PANEL_BOTTOM_GAP,
			readStoredDiffWrap: readStoredDiffWrap,
			writeStoredDiffWrap: writeStoredDiffWrap,
			DIFF_WRAP_STORAGE_KEY: DIFF_WRAP_STORAGE_KEY,
			sessionModelRoute: sessionModelRoute,
			networkPrimary: networkPrimary,
			// Stash / discard / amend: pure decisions and the two rows that live in
			// component state (SSR cannot click), so the render test drives them
			// directly instead of through the panel.
			stashDraft: stashDraft,
			stashable: stashable,
			discardIntent: discardIntent,
			discardConfirmView: discardConfirmView,
			amendView: amendView,
			// Automatic refresh: the pure decision, the two signatures, and the
			// scheduler with injectable timers, so the render test can drive it
			// with a fake clock instead of waiting real seconds.
			autoRefreshDelay: autoRefreshDelay,
			createAutoRefresher: createAutoRefresher,
			frameSignature: frameSignature,
			diffValueSignature: diffValueSignature,
			readStoredAutoRefresh: readStoredAutoRefresh,
			AUTO_REFRESH_STORAGE_KEY: AUTO_REFRESH_STORAGE_KEY,
			AUTO_REFRESH_PANEL_MS: AUTO_REFRESH_PANEL_MS,
			AUTO_REFRESH_IDLE_MS: AUTO_REFRESH_IDLE_MS
		};
		return module.exports;
	}
});
