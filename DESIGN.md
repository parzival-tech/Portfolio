---
version: alpha
name: Open Studio
description: Jaran Arroyo’s portfolio for exploring projects on a canvas or in a list.
colors:
  canvas: "#FAFAFC"
  surface: "#FFFFFF"
  surface-inset: "#F4F5F8"
  control-track: "#EFF1F5"
  ink: "#18191F"
  ink-secondary: "#555B69"
  ink-muted: "#6A7080"
  tools: "#202126"
  selection: "#245CFF"
  navigation: "#285BFF"
  selection-row: "#DFE8FF"
  selection-tree: "#F0F4FF"
  action-quiet: "#EDF2FF"
  pointer-host: "#E94F28"
  line-chrome: "#DBDFE8"
  line-panel: "#E3E5EB"
  yunque: "#C7F685"
  arecibo: "#D9C3FF"
  ceiba: "#FFC3AC"
  morro: "#FFE98B"
  planning-toolkit: "#ABDDFF"
  atomic-hover: "#194AD9"
  atomic-pressed: "#123AAB"
  atomic-focus: "#103DAF"
typography:
  canvas-name:
    fontFamily: Inter
    fontSize: 150px
    fontWeight: 800
    letterSpacing: -7px
    lineHeight: 1.22
  sender:
    fontFamily: Inter
    fontSize: 120px
    fontWeight: 800
    letterSpacing: -5.6px
    lineHeight: 0.92
  proof-headline:
    fontFamily: Inter
    fontSize: 95px
    fontWeight: 800
    letterSpacing: -5.4px
  inspector-title:
    fontFamily: Inter
    fontSize: 58px
    fontWeight: 800
    letterSpacing: -3px
  layers-heading:
    fontFamily: Inter
    fontSize: 37px
    fontWeight: 700
    letterSpacing: -1.6px
  layer-name:
    fontFamily: Inter
    fontSize: 27px
    fontWeight: 600
    letterSpacing: -1px
  summary:
    fontFamily: Inter
    fontSize: 19px
    fontWeight: 550
    letterSpacing: -0.4px
    lineHeight: 1.32
  action:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    letterSpacing: -0.3px
  active-tab:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    letterSpacing: -0.3px
    lineHeight: 1.25
  index:
    fontFamily: Geist Mono
    fontSize: 15px
    fontWeight: 550
    letterSpacing: 0px
  phone-heading:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: 700
    letterSpacing: -0.8px
  phone-name:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    letterSpacing: -0.4px
  phone-index:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 550
    letterSpacing: 0px
rounded:
  handle: 1px
  badge: 6px
  action: 12px
  tool: 13px
  dock: 21px
  panel: 22px
  zoom: 24px
spacing:
  gap: 8px
  phone-edge: 12px
  phone-inset: 16px
  panel-inset: 28px
  target: 44px
  action: 48px
  phone-row: 64px
  row: 80px
  focus-width: 3px
components:
  project-action:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  project-action-hover:
    backgroundColor: "{colors.atomic-hover}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  project-action-pressed:
    backgroundColor: "{colors.atomic-pressed}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  project-action-disabled:
    backgroundColor: "{colors.control-track}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  quiet-action:
    backgroundColor: "{colors.action-quiet}"
    textColor: "{colors.selection}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  selected-layer:
    backgroundColor: "{colors.selection-row}"
    textColor: "{colors.ink}"
    typography: "{typography.layer-name}"
  inspector:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-inset}"
  phone-inspector:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.phone-inset}"
---

## Overview

Open Studio lets visitors inspect Jaran Arroyo’s work by arranging projects on a canvas or browsing an ordered list. Both views lead to the same case studies. Coquí answers questions and points to the project behind an answer.

## Colors

Use canvas behind the dotted workspace, surface for navigation and inspectors, and surface-inset for property rows. Keep the grid out of text panels.

Use selection for the primary action, focus cues on light backgrounds and selected outlines. Reserve navigation for the active destination. Pair the selected row with ink for the project name and ink-secondary for the client and index. Keep ink-muted on plain white or canvas. On blue controls, separate the atomic-focus ring from the control with a white gap.

Match project artwork to its named tint. Keep the project name visible alongside it. Use pointer-host only for Jaran’s pointer.

## Typography

Set names, summaries and actions in variable Inter. Use Geist Mono for indices, counts and dimensions. Fall back to the system sans and system monospace families respectively.

Scale text with the reader’s root preference. Convert reference tracking proportionally with the type size. Switch to phone heading, name and index roles when the inspector stacks. Let names wrap before truncating actions or hiding the client. Keep form text at least as large as the default body size.

## Layout

Center the workspace within the available width. Keep navigation above the layer tree and inspector. When both columns no longer fit, let the tree span the available width and present the inspector separately. Preserve the selected project, scroll position and reading order through rotation and view changes.

Use the phone edge for the tree and the phone inset inside the inspector. Treat row and target sizes as minimums. Leave a gap between adjacent touch targets and extend the hit area of smaller artwork. Keep fixed controls clear of the home indicator and landscape cutouts. Size overlays to the visible viewport and let the conversation scroll above the keyboard.

Measure layout in CSS pixels. Supply artwork at the rendered width multiplied by display density, reserve its aspect ratio and keep icons vector-based. Keep controls and text independent of the artwork so zoom and text scaling remain usable.

## Elevation & Depth

Use panel dividers between properties. Give the active segment a shallow shadow and reserve deeper shadows for the dock and inspector. Keep selection visible without shadows. Place the modal inspector above the dock and keep the underlying workspace out of the focus order until dismissal.

## Shapes

Use the action radius for project buttons, the panel radius for inspectors and the tool radius inside the dock. Keep selection handles square with the handle radius. Keep the focus ring outside the target and clear of clipping edges.

## Components

Compose a layer row from the project thumbnail, name, client and index. Give the row a named selection control and a separate disclosure when it expands. Combine rows into the project list and pair it with the inspector in the studio template. Populate each page from the same project records so the canvas, list and Coquí links agree.

Use Base UI tabs for switching panels within the page. Use links for destinations and buttons for actions. Keep project content server-renderable. Let the interactive studio module own the current view, selected project and open panel. Keep focus management, keyboard navigation and state styling inside the reusable controls.

Use an inline inspector on wide screens. When it becomes modal, name it from the project heading, support Escape and restore focus to the opener. Keep a visible close action. Give keyboard users a way to select and open each project without dragging.

Pair the Coquí message field with a visible send action. Announce pending replies politely, preserve the question on failure and offer retry. Show suggested questions before the first message. Keep the draft during refresh and prevent duplicate sends while pending.

## Do's and Don'ts

- Show a persistent selected marker and a distinct keyboard focus ring. Don’t rely on tint alone.
- Gate hover effects by pointer capability. Keep pressed and disabled states legible on touch screens.
- Respect reduced motion by replacing travel, automatic playback and animated reveals with immediate state changes.
- Keep zoom available. Check VoiceOver reading order, enlarged text, keyboard dismissal and rotation in Safari on an iPhone before release.
