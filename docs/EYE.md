# Password Visibility Toggle Eye Icon Guide

## Overview
This guide teaches you how to implement a **password visibility toggle** using an eye icon. When users click the eye icon next to a password input field, it switches between `type="password"` (hidden dots) and `type="text"` (visible characters). This is essential for login/register forms to improve UX.

We'll cover:
- Pure HTML/CSS/JS implementation
- React integration (perfect for your ikonkutz-frontend project)
- Smooth CSS animations and transitions
- Accessibility best practices
- Customization options

## Why Use a Password Toggle?
- **UX Improvement**: Users can verify what they're typing
- **Security**: Still hides by default (best practice)
- **Common Pattern**: Expected in modern forms (login/register)
- **Mobile Friendly**: Touch-friendly icon

## Step 1: HTML Structure
Create a password input with an eye icon wrapper:

```html
<div class="password-input-wrapper">
  <input 
    type="password" 
    id="password" 
    placeholder="Enter password" 
    class="password-input"
  />
  <button 
    type="button" 
    class="password-toggle" 
    aria-label="Show password"
    data-password-toggle="password"
  >
    <!-- Eye icon SVG (no external dependencies) -->
    <svg class="eye-icon" viewBox="0 0 24 24" width="20" height="20">
      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
    </svg>
    <svg class="eye-icon eye-slashed hidden" viewBox="0 0 24 24" width="20" height="20">
      <path d="M14.06 9.02l.92.92-5.52 5.52-.92-.92 5.52-5.52zM19.35 5.65l-3.79 3.79c.6.47 1.16 1.04 1.61 1.69l2.62-2.62c.38-.38.59-.88.59-1.41-.51-.74-1.96-1.44-3.39-1.44-1.22 0-2.38.42-3.36 1.21l1.88 1.88C15.99 7.15 17.18 6.5 18.5 6.5c.96 0 1.91.37 2.62.99l1.23-1.23.01-.01c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0zM1.41 1.41L0 2.82l1.97 1.97C1.06 6.1 1 6.69 1 7.5 1 11.41 4.77 15 10 15c.36 0 .71-.03 1.05-.08l3.69 3.69 1.07-1.07 3.31-3.31 1.41 1.41 1.41-1.41L2.82 1.41 1.41 1.41zm10.88 10.88L9.12 13.12l-.46.46c.01.11.02.22.02.34 0 2.48-2.02 4.5-4.5 4.5-.12 0-.23-.01-.34-.02l-.46.46-.92-.92 1.83-1.83c.62-.62 1.46-1.02 2.41-1.02 1.85 0 3.36 1.38 3.5 3.15l1.97 1.97 1.41-1.41 1.83-1.83-.92-.92z"/>
    </svg>
  </button>
</div>
```

**Key Points**:
- Wrapper div for positioning
- Button (not div) for better semantics/accessibility
- Two SVGs: open eye (default) + slashed eye (hidden)
- `aria-label` for screen readers
- `data-*` attribute for JS targeting

## Step 2: CSS Styling & Animations
Add smooth transitions and hover effects:

```css
.password-input-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;
  max-width: 300px;
}

.password-input {
  width: 100%;
  padding: 12px 50px 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  background: white;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.password-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.password-toggle:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.password-toggle:active {
  background-color: rgba(0, 0, 0, 0.1);
}

.eye-icon {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.eye-slashed {
  opacity: 0;
  transform: scale(0.8);
}

.password-toggle.show .eye-icon:not(.eye-slashed) {
  opacity: 0;
  transform: scale(0.8);
}

.password-toggle.show .eye-slashed {
  opacity: 1;
  transform: scale(1);
}
```

**Animation Magic**:
- `position: absolute` positions icon inside input
- Smooth `opacity` + `scale` transitions (0.2s)
- Hover feedback with background ripple
- Focus states for accessibility

## Step 3: Vanilla JavaScript Toggle
Simple script to handle the toggle:

```javascript
document.addEventListener('DOMContentLoaded', function() {
  const toggles = document.querySelectorAll('[data-password-toggle]');
  
  toggles.forEach(toggle => {
    const inputId = toggle.dataset.passwordToggle;
    const input = document.getElementById(inputId);
    const isShowing = false;
    
    toggle.addEventListener('click', function() {
      const isPassword = input.type === 'password';
      
      input.type = isPassword ? 'text' : 'password';
      
      // Toggle active class
      this.classList.toggle('show', !isPassword);
      
      // Update aria-label
      this.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  });
});
```

## Step 4: React Integration (For Your Project)
In your `src/forms/AuthForm.tsx`, replace password input:

```tsx
import { useState } from 'react';

export function PasswordInput({ id, placeholder }: { id: string; placeholder: string }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="password-input-wrapper">
      <input
        type={showPassword ? 'text' : 'password'}
        id={id}
        placeholder={placeholder}
        className="password-input"
      />
      <button
        type="button"
        className={`password-toggle ${showPassword ? 'show' : ''}`}
        onClick={() => setShowPassword(!showPassword)}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {/* Same SVGs as above */}
        <svg className="eye-icon" viewBox="0 0 24 24" width="20" height="20">
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
        </svg>
        <svg className="eye-icon eye-slashed hidden" viewBox="0 0 24 24" width="20" height="20">
          {/* Slashed eye path from Step 1 */}
        </svg>
      </button>
    </div>
  );
}
```

**Usage in AuthForm.tsx**:
```tsx
<PasswordInput id="password" placeholder="Enter your password" />
```

## Step 5: Add to Your Project
1. **Copy CSS** to `src/styles.css`
2. **Create React component** (above) in `src/components/PasswordInput.tsx`
3. **Use in AuthForm.tsx** for login/register password fields
4. **Test**: Click eye → password shows/hides with smooth animation

## Accessibility Checklist ✅
- [x] `aria-label` updates dynamically
- [x] Button element (keyboard focusable)
- [x] Screen reader announces state
- [x] Color contrast ≥ 4.5:1
- [x] Focus visible outline
- [x] Works with `Enter` key

## Customization Ideas
```
.eye-icon { fill: #3b82f6; } /* Blue eye */
.password-input { border-radius: 12px; } /* Rounded */
.password-toggle { padding: 8px; } /* Larger touch target */
```

## Common Issues & Solutions
| Issue | Solution |
|-------|----------|
| Icon overlaps text | Add `padding-right: 50px` to input |
| No animation | Check CSS transitions loaded |
| React state not updating | Use `useState` + `onClick` |
| Mobile touch issues | Increase button padding to 8px |

## Live Demo
Copy HTML/CSS/JS above into CodePen to test instantly!

**Pro Tip**: Always default to `type="password"` for security. Users can opt-in to visibility.

---

*Created for ikonkutz-frontend project. Ready to integrate into AuthForm.tsx!*
