# RADIOLOGY Component Usage Reference

## Overview

This project uses **shadcn/ui** components - pre-built, accessible React components. All components are customizable and follow Tailwind CSS conventions.

## Core Components Used in RADIOLOGY

### Layout Components

#### Card
Used for content grouping and sections.
```tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

<Card className="border-border">
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Subtitle</CardDescription>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

**Used in:** Dashboard cards, all pages

---

### Form Components

#### Input
Text input field.
```tsx
import { Input } from '@/components/ui/input'

<Input
  type="email"
  placeholder="Enter email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  className="border-border"
/>
```

**Used in:** Login, Register, Upload pages

#### Textarea
Multi-line text input.
```tsx
import { Textarea } from '@/components/ui/textarea'

<Textarea
  placeholder="Enter findings..."
  value={findings}
  onChange={(e) => setFindings(e.target.value)}
  className="border-border min-h-[120px]"
/>
```

**Used in:** Report form

#### Select
Dropdown selection.
```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

<Select value={scanType} onValueChange={setScanType}>
  <SelectTrigger className="border-border">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="xray">X-ray</SelectItem>
    <SelectItem value="mri">MRI</SelectItem>
    <SelectItem value="ct">CT Scan</SelectItem>
  </SelectContent>
</Select>
```

**Used in:** Upload page, Filter sections

---

### Action Components

#### Button
Primary action buttons.
```tsx
import { Button } from '@/components/ui/button'

// Primary button
<Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
  Submit
</Button>

// Outline button
<Button variant="outline" className="border-border bg-transparent">
  Cancel
</Button>

// Small button
<Button size="sm">Small</Button>

// With icon
<Button className="gap-2">
  <Icon className="w-4 h-4" />
  Button Text
</Button>
```

**Used in:** All pages

#### Alert Dialog
Confirmation dialogs before important actions.
```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button>Delete</Button>
  </AlertDialogTrigger>
  <AlertDialogContent className="border-border">
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogCancel>Cancel</AlertDialogCancel>
    <AlertDialogAction>Confirm</AlertDialogAction>
  </AlertDialogContent>
</AlertDialog>
```

**Used in:** Report submission confirmation

---

### Feedback Components

#### Alert
Informational, warning, or error messages.
```tsx
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

// Error alert
<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertDescription>Error message</AlertDescription>
</Alert>

// Success alert (custom styling)
<Alert className="bg-green-50 border-green-200">
  <CheckCircle2 className="h-4 w-4 text-success" />
  <AlertDescription className="text-success">Success!</AlertDescription>
</Alert>

// Info alert
<Alert className="bg-primary/5 border-primary/20">
  <AlertCircle className="h-4 w-4 text-primary" />
  <AlertDescription>Information</AlertDescription>
</Alert>
```

**Used in:** All pages for feedback

#### Badge
Small label/tag component.
```tsx
import { Badge } from '@/components/ui/badge'

// Filled badge
<Badge className="bg-destructive text-destructive-foreground">
  Critical
</Badge>

// Outlined badge
<Badge variant="outline" className="border-border">
  Normal
</Badge>
```

**Used in:** Worklist priority and status indicators

---

### Data Display Components

#### Table
Display structured data.
```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

<Table>
  <TableHeader>
    <TableRow className="hover:bg-transparent border-border">
      <TableHead className="text-foreground">Column 1</TableHead>
      <TableHead className="text-foreground">Column 2</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="border-border hover:bg-muted/50">
      <TableCell className="text-foreground">Data 1</TableCell>
      <TableCell className="text-foreground">Data 2</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

**Used in:** Worklist, Reports History tables

---

## Icons (Lucide React)

Icons used throughout the app:
```tsx
import {
  Activity, AlertCircle, CheckCircle2, Clock, TrendingUp, // Dashboard
  Upload, List, FileText, BarChart3, // Navigation
  Download, Eye, Search, Filter, Menu, X, LogOut // Actions
} from 'lucide-react'

// Use icons
<Activity className="w-5 h-5 text-primary" />
```

**Icon sizing convention:**
- Navigation: `w-5 h-5`
- Inline with text: `w-4 h-4`
- Large accent: `w-12 h-12`

---

## Charts (Recharts)

Visualization library for data.

### Bar Chart
```tsx
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const data = [
  { name: 'Stage 1', value: 400 },
  { name: 'Stage 2', value: 300 },
]

<ResponsiveContainer width="100%" height={300}>
  <BarChart data={data}>
    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
    <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
    <YAxis stroke="var(--color-muted-foreground)" />
    <Tooltip contentStyle={{ backgroundColor: 'var(--color-card)' }} />
    <Bar dataKey="value" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
```

### Pie Chart
```tsx
import { PieChart, Pie, Cell, Tooltip } from 'recharts'

const data = [
  { name: 'Normal', value: 100, fill: '#10B981' },
  { name: 'Abnormal', value: 25, fill: '#EF4444' },
]

<PieChart width={400} height={300}>
  <Pie
    data={data}
    cx="50%"
    cy="50%"
    outerRadius={100}
    dataKey="value"
  >
    {data.map((entry, index) => (
      <Cell key={`cell-${index}`} fill={entry.fill} />
    ))}
  </Pie>
  <Tooltip />
</PieChart>
```

**Used in:** Dashboard charts

---

## Theme/Design Tokens

### Colors (CSS Variables)

Defined in `globals.css`. Use Tailwind classes to apply:

```tsx
// Background & Text
className="bg-background text-foreground"  // Main background
className="bg-card text-card-foreground"   // Card backgrounds
className="bg-muted text-muted-foreground" // Muted sections

// Semantic Colors
className="bg-primary text-primary-foreground"      // Primary actions
className="bg-secondary text-secondary-foreground"  // Secondary actions
className="bg-accent text-accent-foreground"        // Accent highlights
className="bg-destructive text-destructive-foreground" // Errors/dangerous
className="text-success"                           // Success states
className="text-warning"                           // Warnings

// Interactive
className="border-border"                          // Border color
className="ring-ring"                              // Focus ring

// Sidebar
className="bg-sidebar text-sidebar-foreground"
className="bg-sidebar-primary text-sidebar-primary-foreground"
```

### Radius
Consistent rounded corners:
```tsx
className="rounded-lg"     // Medium radius (10px)
className="rounded-sm"     // Small radius (6px)
className="rounded-xl"     // Large radius (14px)
```

---

## Responsive Design Patterns

### Grid Responsive
```tsx
{/* Mobile: 1 col, Tablet: 2 cols, Desktop: 4 cols */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Items */}
</div>
```

### Flex Responsive
```tsx
{/* Stack on mobile, row on desktop */}
<div className="flex flex-col md:flex-row gap-4">
  {/* Items */}
</div>
```

### Text Responsive
```tsx
<h1 className="text-xl md:text-2xl lg:text-3xl">
  Responsive heading
</h1>
```

### Hide/Show
```tsx
<div className="hidden lg:block">
  {/* Visible only on desktop */}
</div>

<button className="lg:hidden">
  {/* Visible only on mobile/tablet */}
</button>
```

---

## Common Patterns

### Loading State
```tsx
import { Loader2 } from 'lucide-react'

<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isLoading ? 'Processing...' : 'Submit'}
</Button>
```

### Form Group
```tsx
<div className="space-y-2">
  <label htmlFor="field" className="text-sm font-medium text-foreground">
    Label
  </label>
  <Input id="field" placeholder="Placeholder" />
</div>
```

### Empty State
```tsx
<div className="text-center py-8 text-muted-foreground">
  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
  <p>No data available</p>
</div>
```

### Disabled Input
```tsx
<Input
  placeholder="Disabled"
  disabled
  className="border-border cursor-not-allowed"
/>
```

---

## Tailwind CSS Classes Reference

### Layout
- `flex`, `grid`, `block`, `inline-block`
- `flex-col`, `flex-row`
- `gap-4`, `gap-x-2`, `gap-y-6`
- `p-4`, `px-6`, `py-2` (padding)
- `m-4`, `mx-2`, `my-6` (margin)

### Alignment
- `items-center`, `items-start`, `items-end`
- `justify-center`, `justify-between`, `justify-start`
- `text-left`, `text-center`, `text-right`

### Sizing
- `w-full`, `w-1/2`, `w-1/3`
- `h-full`, `h-screen`
- `min-h-[120px]`, `max-w-4xl`

### Typography
- `text-sm`, `text-base`, `text-lg`, `text-xl`
- `font-bold`, `font-semibold`, `font-medium`
- `text-foreground`, `text-muted-foreground`

### Effects
- `border`, `border-border`
- `rounded-lg`, `rounded-full`
- `shadow`, `shadow-md`
- `hover:bg-muted`, `hover:underline`
- `transition-colors`, `duration-200`

---

## Best Practices

1. **Always use design tokens** - Don't use hardcoded colors
2. **Responsive first** - Start with mobile styles
3. **Consistent spacing** - Use Tailwind spacing scale
4. **Accessible colors** - Check contrast ratios
5. **Component composition** - Break UI into smaller pieces
6. **Type safety** - Use TypeScript interfaces
7. **Error states** - Always show user feedback
8. **Loading states** - Show loading indicators for async operations

---

## Useful Resources

- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Recharts Documentation](https://recharts.org)
- [Lucide Icons](https://lucide.dev)
- [React Documentation](https://react.dev)

---

All components are pre-installed and ready to use. Import as needed!
