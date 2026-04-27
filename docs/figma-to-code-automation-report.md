# Figma-to-Code Automation Workflow Report

## 1. Introduction

This report presents the findings and proposed workflow from the Figma-to-code automation assignment. The objective of this assignment was to explore how AI-assisted tools and structured workflows can help convert Figma designs into front-end code more efficiently, consistently, and with improved design accuracy.

The study focused on identifying a repeatable process that can be used by a development team, rather than depending only on one-time prompt-based code generation. The proposed workflow introduces a structured starter kit that includes design tokens, reusable prompts, Figma data caching, component-level implementation guidelines, verification scripts, snapshot testing, MCP configuration, and workflow documentation.

The overall goal is to improve the speed and consistency of front-end development while maintaining design intent, code quality, and team-level reusability.

---

## 2. Objective of the Assignment

The main objective of this assignment was to evaluate and document a practical Figma-to-code automation workflow that can support front-end development activities.

The key objectives were:

- To explore how AI tools can assist in converting Figma designs into usable front-end code.
- To create a repeatable workflow instead of relying on isolated prompts.
- To improve consistency in component creation using design tokens and documented patterns.
- To reduce manual effort in repetitive UI development tasks.
- To introduce verification and visual comparison methods to identify design drift.
- To configure Figma access through MCP where supported.
- To create reusable prompts and workflow documentation that can help the team in future projects.
- To understand the limitations of AI-assisted Figma-to-code conversion and identify areas for further improvement.

---

## 3. Background

Traditionally, converting Figma designs into front-end code involves a manual process where developers inspect the design, extract colors, typography, spacing, dimensions, assets, and layout details, and then recreate the interface in code.

While this approach gives developers full control, it can also be time-consuming, especially for repetitive UI components, landing pages, dashboards, data visualizations, maps, charts, and pre-sales demo interfaces.

AI-assisted development tools now provide an opportunity to speed up this process. However, direct prompting such as “convert this Figma design into code” often leads to inconsistent output. The generated code may miss design tokens, use incorrect spacing, make assumptions, or fail to match the intended responsive behavior.

Therefore, a structured workflow is required. The workflow should guide the AI tool with clear rules, reusable prompts, project context, Figma access configuration, verification steps, and fallback principles. This assignment explores such a workflow.

---

## 4. Overview of the Proposed Workflow

The proposed workflow is based on creating a reusable Figma-to-code starter kit. This starter kit is generated at the beginning of a project and acts as the foundation for future component conversion.

The starter kit includes:

- AI workflow instructions
- Project configuration files
- MCP configuration template
- Figma cache handling
- Design token files
- Component folders
- Reusable prompt templates
- Verification scripts
- Visual snapshot scripts
- Documentation files
- A working example component

The purpose of this structure is to standardize how the AI tool reads design data, extracts tokens, generates components, verifies output, and reports differences from the original design.

Instead of treating Figma-to-code conversion as a single prompt, this workflow treats it as a controlled engineering process.

---

## 5. Proposed Starter Kit Structure

The workflow starts by generating a structured project scaffold. The proposed folder structure is as follows:

```text
.claude/
  skills/
    figma-to-[stack]/
      SKILL.md

.claude/project.json

.figma-cache/

.mcp.example.json
.mcp.json

components/

prompts/
  01-bootstrap-tokens.md
  02-port-component.md
  03-fix-component.md
  04-verify-all.md

scripts/
  init.js
  verify.js
  snapshot.js
  cache.js

snapshots/

tokens.css or tokens.ts

package.json
README.md
STARTING.md
TOKENS_CHANGELOG.md
.gitignore
```

Each folder and file has a specific purpose in the workflow.

The `.claude/skills/figma-to-[stack]/SKILL.md` file contains the main workflow instructions for the AI tool. This file defines how the AI should behave when converting designs into code.

The `.figma-cache/` folder stores cached Figma API responses. This avoids repeated API calls and improves consistency during implementation.

The `components/` folder contains the generated UI components. Each component can have its own implementation files, metadata, styles, and test files depending on the technology stack.

The `prompts/` folder stores reusable prompt templates for common tasks such as extracting tokens, porting components, fixing components, and verifying all components.

The `scripts/` folder contains automation scripts for project setup, cache management, component verification, and visual snapshot testing.

The `tokens.css` or `tokens.ts` file stores the design tokens extracted from Figma, such as colors, spacing, typography, border radius, shadows, and other reusable visual values.

The `README.md` and `STARTING.md` files provide setup instructions and a short runbook for the team.

---

## 6. MCP Configuration for Figma Access

To allow the AI coding tool to read Figma design data, the workflow can use a Figma MCP server where supported. The MCP configuration connects the AI tool to Figma through a Figma access token.

A sample `.mcp.example.json` file can be included in the repository. The actual `.mcp.json` file should be created locally and excluded from Git because it contains sensitive access tokens.

### 6.1 Example MCP Configuration

```json
{
  "mcpServers": {
    "figma-api": {
      "command": "npx",
      "args": [
        "-y",
        "figma-developer-mcp",
        "--stdio"
      ],
      "env": {
        "FIGMA_API_KEY": "REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN"
      },
      "disabled": false
    }
  }
}
```

The placeholder value `REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN` should be replaced with the actual token only in the local `.mcp.json` file.

The real `.mcp.json` file should be added to `.gitignore`:

```gitignore
.mcp.json
.figma-cache/
snapshots/
node_modules/
.env
```

This prevents accidental exposure of private Figma access tokens.

---

## 7. Figma Access Token Workflow

There are two practical ways to configure access depending on the project situation.

### 7.1 Using the Organization's Figma Account

If the design file is available in the organization’s Figma account, the team can generate a personal access token from an authorized Figma account that has access to the required file.

The generated token can then be added to the local `.mcp.json` file.

This approach is useful when:

- The design file belongs to the organization.
- The developer has permission to access the file.
- The workflow is being tested against an official project design.
- The organization allows use of personal access tokens for internal development workflows.

However, the token should not be shared publicly or committed to Git.

### 7.2 Using a Local or Personal Figma Copy

If using the original organization file directly is not preferred, another option is to duplicate the Figma design into a personal or local Figma workspace.

This can be described as creating a duplicate, local copy, or working version of the Figma file.

Suggested wording:

> For testing and experimentation, a duplicate working copy of the Figma file can be created in a personal or local Figma workspace. A personal access token can then be generated from that Figma account and used in the MCP configuration.

This approach is useful when:

- The team wants to test automation without affecting the original file.
- The developer wants a safe working copy for experimentation.
- The original file has restricted permissions.
- The workflow is being evaluated as a proof of concept.

The duplicated file should still follow company data and access policies.

---

## 8. Steps to Generate a Figma Personal Access Token

The following steps can be used to generate a Figma personal access token:

1. Log in to the Figma account.
2. From the Figma file browser, open the account menu.
3. Select **Settings**.
4. Go to the **Security** tab.
5. Scroll to the **Personal access tokens** section.
6. Click **Generate new token**.
7. Provide a meaningful token name, such as `figma-to-code-mcp`.
8. Set an expiration date based on project or organization policy.
9. Select the required scopes for the workflow.
10. Click **Generate token**.
11. Copy the generated token immediately and store it securely.
12. Replace the placeholder token in the local `.mcp.json` file.
13. Restart the AI coding tool or model session so that the updated MCP configuration is loaded.

The token should be treated like a password. It should not be pasted into public chats, committed to Git, or shared in documentation.

---

## 9. Core Principles of the Workflow

The workflow is guided by a few important principles.

### 9.1 Design Intent Over Blind Pixel Matching

The workflow focuses on preserving design intent rather than blindly matching every pixel.

In real front-end development, a design should not simply be copied visually. It should be converted into maintainable, responsive, accessible, and reusable code. This means the implementation should respect the design system, layout logic, component behavior, and responsive structure.

Pixel accuracy is still important, but it should not come at the cost of poor code quality or maintainability.

### 9.2 Design Tokens as a System

The workflow treats design tokens as a structured system rather than a simple dump of colors and values.

For example, two design values may have the same color code but different meanings. A white color used for a background is not necessarily the same token as a white color used for inverse text.

Example:

```css
--color-background-primary: #ffffff;
--color-text-inverse: #ffffff;
```

Even though both values are the same, their meaning is different. Maintaining semantic tokens helps improve scalability and maintainability.

### 9.3 No Guesswork by AI

A key rule of the workflow is that the AI should not guess missing or unclear design details.

If a Figma value is unreadable, an asset is unavailable, or the design intent is ambiguous, the AI should pause and ask for clarification. This reduces incorrect assumptions and prevents the generated code from drifting away from the original design.

In practical usage, approved fallback rules can also be documented for cases where exact information is unavailable.

### 9.4 Verification as a Quality Gate

The workflow defines completion through verification.

A component is not considered complete only because the AI generated code. It must pass defined verification steps, such as checking computed CSS values and comparing visual snapshots.

This helps move the process from subjective review to measurable quality control.

### 9.5 Cache-First Figma Reads

The workflow uses a cache-first approach for reading Figma data. Figma API responses are stored locally and reused within a defined time period, such as 24 hours.

This helps improve speed, reduce repeated API calls, and ensure the AI works against consistent design data during implementation.

---

## 10. Workflow Stages

The proposed workflow is divided into five major stages.

### Stage 1: Project Setup

The first stage is project setup.

In this stage, the required dependencies are installed, project configuration is created, Figma API or MCP configuration is prepared, and the AI coding tool is started with the correct project context.

The expected setup flow is:

```text
npm install
npm run init
configure .mcp.json
restart or start the AI coding tool
```

The `init.js` script collects basic project information such as:

- Project name
- Figma file key
- Brand color
- Fonts
- Target tech stack
- Component output format

This information is saved in `.claude/project.json` and used as project context for future AI-assisted tasks.

### Stage 2: Token Bootstrapping

The second stage is token bootstrapping.

In this stage, the AI reads Figma’s published variables or design values and creates a token file such as `tokens.css` or `tokens.ts`.

The token file may include:

- Color tokens
- Typography tokens
- Spacing tokens
- Border radius tokens
- Shadow tokens
- Breakpoint tokens
- Component-specific tokens if required

The user or developer reviews the generated tokens before they are finalized. This review step is important because AI may not always understand the semantic purpose of each token correctly.

A token changelog is also maintained in `TOKENS_CHANGELOG.md` so that future changes can be tracked.

### Stage 3: Component Porting

The third stage is the main component conversion stage.

The proposed workflow follows seven steps for porting a component:

1. Read Figma data using a cache-first method.
2. Read existing precedent components in the project.
3. Classify the component as primitive, composition, or layout.
4. Reconcile design values with existing tokens.
5. Write the component files.
6. Verify the component numerically.
7. Capture and compare visual snapshots.

This stage ensures that each component is not generated in isolation. The AI first studies the existing project structure and reusable patterns before writing new code.

For example, if a button component already exists, the AI should reuse or extend the same pattern instead of creating a completely different implementation.

### Stage 4: Targeted Fixes

The fourth stage is targeted correction.

After the first component implementation, there may be differences between the generated output and the Figma design. These differences could be related to spacing, typography, colors, layout, icons, responsive behavior, or assets.

Instead of regenerating the full component, the workflow uses a targeted fix prompt. This helps the AI focus only on the specific issue.

Examples:

- Fix button padding.
- Correct heading font size.
- Adjust card spacing.
- Replace placeholder icon with actual asset.
- Align mobile layout with the design.
- Correct color token usage.

This approach reduces the risk of breaking already working parts of the component.

### Stage 5: Verify All

The final stage is full verification.

In this stage, all generated components are verified together. The workflow runs the verification and snapshot scripts across all components and produces a drift report.

The report identifies components that pass, components that fail, and areas where visual or numerical differences exist.

This gives the team a clear overview of the current quality of the generated UI implementation.

---

## 11. Scripts Included in the Workflow

The proposed workflow includes four main scripts.

### 11.1 init.js

The `init.js` script is responsible for initial project setup.

It asks the user for basic project information such as project name, Figma file key, brand color, fonts, and target stack. It then writes this information into a project configuration file.

This helps the AI tool understand the project context before generating components.

### 11.2 cache.js

The `cache.js` script manages the local Figma cache.

It supports commands such as:

```text
list
clear
stale
```

The cache stores Figma API responses inside `.figma-cache/`. This improves performance and reduces repeated API usage.

The cache also supports a defined time-to-live, such as 24 hours, so outdated design data can be refreshed when required.

### 11.3 verify.js

The `verify.js` script is used for numerical verification.

The proposed idea is to render a component using Puppeteer, read the computed CSS values, and compare them against cached Figma data property by property.

The comparison may include:

- Width
- Height
- Padding
- Margin
- Font size
- Font weight
- Line height
- Color
- Background color
- Border radius
- Border color

The proposed tolerance is:

- 0.5px tolerance for length-based values
- Exact matching for colors

If the component matches the expected values, the script exits with code `0`. If mismatches are found, it exits with code `1`.

This creates a measurable quality gate for the implementation.

However, it is important to note that exact comparison between Figma and browser-rendered CSS may not always be perfect. Font rendering, browser layout behavior, responsive differences, and auto-layout conversion may create small variations. Therefore, this script should be treated as a practical quality aid rather than a perfect guarantee of pixel accuracy.

### 11.4 snapshot.js

The `snapshot.js` script captures visual snapshots of components at different screen widths.

The proposed breakpoints are:

- Mobile
- Tablet
- Desktop

The script compares the current output against baseline snapshots using a visual comparison tool such as `pixelmatch`.

A proposed threshold of `0.1%` can be used to detect visual differences.

This is useful for identifying unintended changes during future updates.

---

## 12. Reusable Prompt Templates

The workflow includes four reusable prompt templates. These prompts act as thin wrappers, while the main workflow logic is stored in the skill or instruction file.

### 12.1 01-bootstrap-tokens.md

This prompt is used to generate the initial token file from Figma’s published variables.

Its purpose is to extract and organize design tokens in a meaningful way.

Expected output:

- `tokens.css` or `tokens.ts`
- Token documentation
- Token changelog entry

### 12.2 02-port-component.md

This prompt is used to port one component from Figma into code.

It follows the seven-step component workflow:

1. Cache-first Figma read
2. Read existing components
3. Classify component type
4. Reconcile tokens
5. Generate code
6. Verify numerically
7. Snapshot visually

This is the main working prompt for component development.

### 12.3 03-fix-component.md

This prompt is used for targeted corrections.

Instead of asking the AI to regenerate the full component, this prompt focuses on specific issues found during review or verification.

This improves control and reduces the chance of unnecessary code changes.

### 12.4 04-verify-all.md

This prompt is used to run verification across all components.

It checks the current state of the component library and reports visual or numerical drift.

This prompt is useful before handoff, review, or demo preparation.

---

## 13. Example Component

The starter kit includes a working example component, such as a button primitive.

The button component demonstrates the full workflow pattern:

- It uses design tokens.
- It follows the project’s file structure.
- It includes component metadata if required.
- It can be verified through `verify.js`.
- It can be captured through `snapshot.js`.

A button is a suitable first example because it is a primitive component and is commonly reused across most interfaces.

For a React-based stack, the file structure may look like:

```text
components/
  button/
    Button.tsx
    Button.module.css
    Button.stories.tsx
    meta.json
```

For a Drupal/Twig-based stack, the file structure may look like:

```text
components/
  button/
    button.twig
    button.css
    button.js
    button.yml
    README.md
```

This flexibility allows the same workflow to be adapted to different front-end stacks.

---

## 14. Customization Based on Technology Stack

The workflow is designed to be stack-adaptable.

Depending on the selected technology stack, the generated files and implementation style can change.

For example, for a React project, the workflow may generate:

- `.tsx` component files
- TypeScript token exports
- Storybook stories
- Vite-based preview setup

For a plain HTML/CSS/Twig or Drupal project, the workflow may generate:

- Twig templates
- CSS files
- JavaScript behavior files if required
- CSS custom properties
- Standalone HTML preview files

This makes the workflow useful for multiple front-end environments.

---

## 15. Role of AI in the Workflow

In this workflow, AI is not used as a simple code generator. Instead, it acts as an assistant within a controlled development process.

The AI is expected to:

- Read project instructions.
- Understand the target tech stack.
- Extract or use design tokens.
- Follow established component patterns.
- Avoid guessing unclear values.
- Generate maintainable component code.
- Run or suggest verification steps.
- Report mismatches clearly.
- Apply targeted fixes based on feedback.

This approach improves the reliability of AI-assisted development because the AI works within predefined rules rather than generating output freely.

---

## 16. Benefits of the Workflow

The proposed workflow provides several benefits.

### 16.1 Improved Development Speed

The workflow can reduce the time required to create repetitive UI components, especially when design tokens and component patterns are already available.

It can be particularly useful for:

- Landing pages
- Marketing pages
- Pre-sales demos
- Static prototypes
- Design system components
- Dashboard UI sections
- Maps, charts, and data visualization layouts

### 16.2 Better Consistency

By using design tokens and reusable prompts, the generated components are more likely to follow a consistent visual system.

This reduces differences in colors, spacing, typography, and layout across components.

### 16.3 Reduced Manual Repetition

Developers often spend time manually checking Figma values and recreating similar UI patterns. This workflow reduces repetitive manual work by automating parts of the process.

The developer can then focus more on logic, responsiveness, accessibility, integration, and final quality review.

### 16.4 Improved Prompting Skills

The workflow also helps improve the team’s overall prompting skills.

Instead of writing random prompts for each task, the team can learn to write structured prompts with clear context, expected output, constraints, verification rules, and fallback behavior.

These prompting skills are useful not only for Figma-to-code conversion but also for other development tasks such as debugging, refactoring, documentation, and component generation.

### 16.5 Better Documentation

The starter kit includes documentation files such as `README.md`, `STARTING.md`, and `TOKENS_CHANGELOG.md`.

This helps future developers understand:

- How to set up the workflow
- How to run the project
- How to generate tokens
- How to port components
- How to verify output
- How token changes are tracked

The workflow can also support the creation of `SKILL.md`-like files, which document repeatable development practices for future use.

### 16.6 Useful for Pre-Sales and Demo Work

The workflow can be useful for quickly generating polished UI prototypes for pre-sales demos.

In many pre-sales scenarios, teams need to show a visual concept or interactive static prototype quickly. AI-assisted Figma-to-code workflows can help produce such demos faster, especially when the goal is to present visual direction rather than build a fully integrated production system.

---

## 17. Tools and Supporting Practices

The assignment also considered the broader tooling ecosystem around Figma-to-code automation.

Tools and practices explored or considered include:

- AI coding assistants such as Claude Code, Codex, Cursor, and Antigravity
- Figma Developer MCP or API-based design reading
- Prompt libraries for repeatable workflows
- Local cache for Figma API responses
- Visual regression testing
- Documentation tools such as Notion, Obsidian, and NotebookLM for research and internal notes

Although the presented starter kit uses a Claude-style `SKILL.md` concept, the same principles can be adapted to other tools by using project rules, instruction files, prompt libraries, or coding agent guidelines.

---

## 18. Limitations and Challenges

While the workflow is promising, there are several limitations and challenges.

### 18.1 Figma and Browser Rendering Differences

Figma layout and browser layout are not always identical. Auto-layout, font rendering, line heights, shadows, and spacing can appear slightly different in the browser.

Therefore, full pixel-perfect matching may not always be practical.

### 18.2 Dependency on Design Quality

The quality of generated code depends heavily on the quality of the Figma design.

If the design does not use proper auto-layout, naming conventions, variables, reusable components, or consistent spacing, the AI may struggle to generate clean and maintainable code.

### 18.3 Token Extraction Requires Human Review

AI can help extract design tokens, but human review is still required to ensure semantic correctness.

For example, the AI may identify a color value correctly but may not understand whether it should be a background token, border token, text token, or brand token.

### 18.4 Verification Scripts Need Practical Testing

The proposed `verify.js` and `snapshot.js` scripts are strong ideas, but they need real project-level testing.

Automated comparison can help identify visual drift, but it should not fully replace manual developer review.

### 18.5 AI May Still Make Assumptions

Even with clear instructions, AI tools may sometimes make assumptions, generate unnecessary code, or miss project-specific conventions.

This can be reduced through better prompt design, stronger project instructions, smaller task scopes, and iterative review.

### 18.6 Tooling and Access Limitations

Some workflows may depend on tool availability, Figma API access, MCP configuration, rate limits, or paid features such as Figma Dev Mode.

A practical workflow should include fallbacks for cases where full access is not available.

### 18.7 Token and Security Risks

Figma access tokens must be handled carefully. If a token is exposed, it may allow unauthorized access to Figma resources depending on the scopes granted.

The workflow should therefore use `.mcp.example.json` for documentation and keep the real `.mcp.json` file local and ignored from Git.

---

## 19. Observations from the Assignment

The assignment showed that Figma-to-code automation is most effective when it is treated as a structured workflow rather than a single AI prompt.

A strong workflow should include:

- Clear project instructions
- Figma access configuration through MCP or API where available
- Design token management
- Reusable prompts
- Cached design data
- Component classification
- Verification methods
- Visual comparison
- Documentation
- Human review

The workflow also highlighted that AI can speed up front-end development, but it should not replace developer judgment. The developer still needs to review code quality, accessibility, responsiveness, maintainability, and integration requirements.

The most practical use cases for this workflow are:

- Creating initial component drafts
- Building static UI prototypes
- Preparing pre-sales demos
- Generating design-system components
- Creating reusable front-end patterns
- Reducing repetitive Figma inspection tasks

---

## 20. Future Improvements

Further improvements can be made to strengthen this workflow.

Possible next steps include:

- Testing the workflow on multiple real Figma components.
- Improving the verification script with more practical comparison rules.
- Adding accessibility checks.
- Adding support for Storybook previews.
- Creating stack-specific versions for React, Drupal/Twig, and plain HTML/CSS.
- Improving image and icon asset extraction.
- Creating a stronger fallback system for missing design data.
- Documenting common errors and fixes.
- Evaluating Claude Code workflows further to see how they can improve and streamline the design-to-code process.
- Comparing the same workflow across tools such as Claude Code, Codex, Cursor, and Antigravity.
- Exploring safer token handling using environment variables or organization-managed access policies.

---

## 21. Conclusion

The proposed Figma-to-code automation workflow provides a structured and practical foundation for improving AI-assisted front-end development.

The main strength of the workflow is that it does not depend only on one-time code generation. Instead, it introduces a repeatable process with setup, Figma access configuration, token extraction, component porting, targeted fixes, verification, visual snapshots, and documentation.

This makes the workflow useful for team-based development because it improves consistency, reduces manual repetition, and creates a documented process that can be reused across projects.

At the same time, the workflow should not be considered a complete replacement for developer review. Human validation is still required to ensure design intent, accessibility, responsiveness, semantic token usage, and code maintainability.

Overall, this workflow is a strong direction for Figma-to-code automation and can be submitted as part of the assignment as a proposed starter-kit-based approach for standardizing AI-assisted UI development.

---

## 22. Summary of Key Takeaways

- Figma-to-code automation works best as a structured workflow, not as a single prompt.
- MCP configuration can help connect AI coding tools to Figma design data where supported.
- Figma personal access tokens should be handled securely and never committed to Git.
- Design tokens are essential for consistency and maintainability.
- AI tools should be instructed not to guess unclear design details.
- Verification and snapshot testing can help detect visual drift.
- The workflow can help improve development speed, especially for static UI, components, dashboards, maps, charts, and pre-sales demos.
- Human review remains important for final quality.
- The workflow can be adapted to different stacks such as React, Drupal/Twig, and plain HTML/CSS.
- Further exploration of Claude Code workflows can help improve and streamline the design-to-code process.
