import {
  Layers,
  Layers2,
  BookOpen,
  LibraryBig,
  ChartColumn,
  Plus,
  Settings,
  Expand,
  Shrink,
  ChevronDown,
  ChevronRight,
  Bookmark,
  Ellipsis,
  Keyboard,
  Undo2,
  Pencil,
  Trash2,
  Lightbulb,
  Upload,
  Download,
  RotateCcw,
  X,
  Clock,
  Check,
  ArrowLeft,
  ArrowRight,
  Search,
  Star,
  Globe,
  Target,
  CheckCircle2,
  ArrowUpRight,
  FileText,
  Files,
  FolderPlus,
  RefreshCw,
  GraduationCap,
  Info,
  CloudOff,
  Save,
  BookOpenCheck,
  Shuffle,
  Flame,
  Timer,
  ArrowDownToLine,
  Eye,
  TextCursorInput,
  Scan,
  Leaf,
} from 'lucide'
const icons = {
  Layers,
  Layers2,
  BookOpen,
  LibraryBig,
  ChartColumn,
  Plus,
  Settings,
  Expand,
  Shrink,
  ChevronDown,
  ChevronRight,
  Bookmark,
  Ellipsis,
  Keyboard,
  Undo2,
  Pencil,
  Trash2,
  Lightbulb,
  Upload,
  Download,
  RotateCcw,
  X,
  Clock,
  Check,
  ArrowLeft,
  ArrowRight,
  Search,
  Star,
  Globe,
  Target,
  CheckCircle2,
  ArrowUpRight,
  FileText,
  Files,
  FolderPlus,
  RefreshCw,
  GraduationCap,
  Info,
  CloudOff,
  Save,
  BookOpenCheck,
  Shuffle,
  Flame,
  Timer,
  ArrowDownToLine,
  Eye,
  TextCursorInput,
  Scan,
  Leaf,
}
export function icon(name, s = 18, fill = false) {
  return (
    '<svg width="' +
    s +
    '" height="' +
    s +
    '" viewBox="0 0 24 24" stroke="currentColor" fill="' +
    (fill ? 'currentColor' : 'none') +
    '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name]
      .map(
        ([tag, props]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(props)
            .map(([k, v]) => k + '="' + v + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  )
}
export const fire =
  '<svg viewBox="0 0 32 38" width="30" height="36" aria-hidden="true"><path d="M6 14C6 17 7 18 8 19C10 11 18 11 15 1C22 3 27 11 26 17C28 16 29 14 29 12C37 27 27 37 16 37C3 37-4 24 6 14" fill="#ff8051"/><path d="M10 25Q10 28 12 28Q11 23 18 17Q18 22 22 24C29 39 5 41 10 25" fill="#ffcd62"/></svg>'
