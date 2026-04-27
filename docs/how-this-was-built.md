# How This Was Built

This starter kit was created from a scaffold-generation prompt and then refined into a Drupal/Twig-focused workflow.

## Why a scaffold prompt was used

The scaffold prompt helped generate a consistent initial structure containing the skill file, prompt library, MCP example config, scripts, component folder, token file, and documentation.

## Why the final template is maintained in Git

The scaffold prompt is useful as a historical and reference artifact, but team members should not regenerate the starter from scratch every time.

The approved Git repository should be the source of truth. This avoids inconsistent folder structures, missing files, and slightly different workflow rules across team members.

## Where the scaffold prompt lives

The original scaffold-generation prompt is stored at:

```text
prompts/scaffold-generation-prompt.md
```

## Design rationale

This starter is Drupal-focused because the current implementation uses Twig, Drupal theme conventions, CSS custom properties, and Drupal-friendly component patterns.

The broader principles can still be adapted to other stacks later.
