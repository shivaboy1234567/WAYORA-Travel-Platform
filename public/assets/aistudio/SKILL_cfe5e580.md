---
name: app-design-language
description: Create or refine a distinctive, consistent visual design language for an app. Use when designing app screens, improving generic AI-generated interfaces, or establishing design rules for future screens.
---

# App design language

Choose a coherent visual direction based on the app's purpose and audience. Use it to guide implementation across screens, including empty, error and success states.

## Choose a direction

Identify the primary user job, frequency of use and emotional context. Choose one dominant direction from the guide below. Combine elements only when they support the same experience.

| Direction | Best fit | Design rules | Distinctive feature |
| --- | --- | --- | --- |
| Quiet | Productivity, travel, finance, utilities | Neutral surfaces, one accent, strong typography, generous space, prominent values and small labels | One memorable moment tied to the core task |
| Character | Learning, habits, wellness, companions | Rounded shapes, confident colors, expressive character, meaningful celebrations | Give the character a functional role and a changing story |
| Atmosphere | Focus, sleep, meditation, mood | Immersive imagery or 3D, soft or dark colors, slow motion, minimal text, optional sound | Build a recognizable visual material or object across the experience |
| Data | Fitness, health, sleep or money tracking | One prominent metric per view, meaningful colors, clear charts or gauges, readable values | Explain what a number means and suggest a useful next action when appropriate |
| Loud | Social events, creators, self-expression | Expressive typography, user content, customizable themes, playful copy on a disciplined layout | Let users personalize the experience within clear layout rules |

## Establish the system

1. Inspect the existing product and constraints. If research tools are available, examine real screens from relevant successful apps in the category. Treat revenue estimates as estimates and avoid copying branded assets.
2. Identify shared conventions and the user needs they serve. Choose one opportunity for differentiation that reinforces the core task.
3. Define the app's own palette, typography, spacing scale, corner radii, icon style, motion and voice. Specify semantic colors and interaction states. Select a signature element with a clear purpose.
4. Write these decisions into a project design file such as DESIGN.md, or update the existing design system. Record tokens, usage rules, examples and the signature element. Have subsequent screen work consult this file.
5. Apply the system to the requested screens. Give each screen a primary job and clear hierarchy. Reuse components and tokens. Design loading, empty, error and success states with human, specific copy.
6. Review for consistency, legibility, contrast, keyboard access and reduced-motion support. Check the core task at relevant screen sizes. Refine any decorative element that competes with the task.

## Glanceable surfaces

When widgets or notifications are part of the product, design them around one glanceable value and one action. Prioritize the widget, then the notification, then the full app when the surface carries the main job. Make notifications timely, specific and easy to control. Use platform constraints and user preferences to determine what belongs there.

## Deliver

Provide the requested design or implementation and the design file when working in a project. State the chosen direction, signature feature and any research or validation limitations. If no project exists, provide a compact design specification in the response.

## Source

Adapted from the design principles in [Why Your Vibe-Coded App Looks Cheap (And How to Make It Premium)](https://youtu.be/w7k7Z-6Cg44). The five directions are a practical heuristic, not an exhaustive classification.
