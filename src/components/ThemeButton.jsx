import { Moon, Sun } from 'lucide-react'
import { useStore } from '../store/store'
import { IconButton, MenuItem } from './ui'

const useDark = () => { const { dark, toggleDark } = useStore(); return { icon: dark ? Sun : Moon, text: dark ? 'Light mode' : 'Dark mode', onClick: toggleDark } }
export function ThemeButton() { const { icon, text, onClick } = useDark(); return <IconButton icon={icon} label={text} onClick={onClick} /> }
export function ThemeItem() { const { icon, text, onClick } = useDark(); return <MenuItem icon={icon} onClick={onClick}>{text}</MenuItem> }
