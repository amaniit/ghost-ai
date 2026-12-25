We need the base Chrome component that frames every editor screen- the top nav bar, and the left sidebar shell. These will be reused and extended in every chapter that follows. 

### Editor Navbar

Create `components/editor/editor-navbar.tsx`

Requirements:
- Fixed-height top nav bar
- left, center, and right sections. 
- The left section contains the sidebar toggle button. 
- Use the `PanelLeftOpen` / `PanelLeftClose` icon based on the sidebar state. 
- The right section stays empty for now. 
- Dark background with a subtle bottom border. 

### Project Sidebar

Create'componets/editor/project-sidebar.tsx'

Requirements:
- Sidebar should float above the editor canvas.
- Opening it should not push page content.
- Slides in from the left.
- Accepts an `isOpen` and `onClose` props.
- Header with `Projects` title + close button.
- shadcn tabs: 
  - My Project
  - Shared.
- Both tabs show empty placeholder state.
- Full-width new project button at the bottom with plus icon.


### Dialog pattern 

Use the existing color tokens from `globals.css` for dialog styling. 

Support:
- title
- description
- footer actions

Do not build actual dialogs yet. 

### Check when done

- New components compile without TypeScript errors
- no lint errors
- Dialog pattern is ready for future use. 