#!/usr/bin/env bash
set -euo pipefail

# Quit Rex before applying these preferences, then reopen it.
write() {
  defaults write com.superlogical.rex "$@"
}

# Appearance and workspace
write Workspace.appearance -string dark
write Workspace.darkThemeID -string merino-dark
write Workspace.lightThemeID -string merino-light
write Workspace.interfaceStyle -string blendTheme
write Workspace.animationStyle -string natural
write Workspace.experiments.isAdvancedAppearanceEnabled -bool false
write Workspace.toolbarBehavior -string hidden
write Workspace.sidebarPosition -string left
write Workspace.sidebarCollapsed -bool false
write Workspace.activityGrouping -string priority
write Workspace.shellIconTheme -string themedAlt
write Workspace.tabStyle -string vertical
write Workspace.tabBarEdge -string bottom
write Workspace.tabsFillAvailableSpace -bool false
write Workspace.tabIconColorMode -string always
write Workspace.tabIconTintMode -string off
write Workspace.tabIconCount -int 3

# Terminal
write Workspace.terminalFontName -string 'JetBrainsMono Nerd Font Mono'
write Workspace.terminalFontPointSize -float 16
write Workspace.terminalCellHeightPercent -float 10
write Workspace.terminalFontSmoothing -bool true
write Workspace.terminalAllowsLigatures -bool false
write Workspace.terminalSmoothScrolling -bool true
write Workspace.terminalCopyOnSelect -bool true
write Workspace.terminalCursorStyle -string block
write Workspace.terminalCursorBlinkUsesCustomInterval -bool false
write Workspace.terminalCursorBlinkIntervalMilliseconds -int 500
write Workspace.cursorShadersEnabled -bool false
write Workspace.experiments.terminalGridAnchor -string top
write Workspace.terminalCustomSchemeLinks -string ask

# Agents, server and updates
write rex.agents.names-sessions -bool true
write rex.developer-mode-enabled -bool false
write rex.server.run-mode -string bundled
write rex.server.automatic-restart-enabled -bool true
write rex.server.block-plugin-reload-enabled -bool false
write rex.server.web-client-origin-patterns -array 'https://rex.superlogical.com'
write SUEnableAutomaticChecks -bool true
write SUAutomaticallyUpdate -bool true
write SUScheduledCheckInterval -float 86400
