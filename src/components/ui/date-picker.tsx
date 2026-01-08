"use client"

import * as React from "react"
import { format, parse, isValid } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function DatePicker({
  date,
  onDateChange,
  placeholder = "Escolha uma data",
  disabled = false,
  className,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")

  // Sync input value with date prop
  React.useEffect(() => {
    if (date) {
      setInputValue(format(date, "dd/MM/yyyy"))
    } else {
      setInputValue("")
    }
  }, [date])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)

    // Try to parse the input as dd/MM/yyyy
    if (value.length === 10) {
      try {
        const parsedDate = parse(value, "dd/MM/yyyy", new Date())
        if (isValid(parsedDate)) {
          onDateChange?.(parsedDate)
        }
      } catch (error) {
        // Invalid date format, ignore
      }
    }
  }

  const handleInputBlur = () => {
    // Try to parse and format the date on blur
    if (inputValue) {
      try {
        const parsedDate = parse(inputValue, "dd/MM/yyyy", new Date())
        if (isValid(parsedDate)) {
          onDateChange?.(parsedDate)
          setInputValue(format(parsedDate, "dd/MM/yyyy"))
        } else {
          // Reset to current date if invalid
          if (date) {
            setInputValue(format(date, "dd/MM/yyyy"))
          } else {
            setInputValue("")
          }
        }
      } catch (error) {
        // Reset on error
        if (date) {
          setInputValue(format(date, "dd/MM/yyyy"))
        } else {
          setInputValue("")
        }
      }
    }
  }

  const handleCalendarSelect = (selectedDate: Date | undefined) => {
    onDateChange?.(selectedDate)
    setIsOpen(false)
  }

  return (
    <div className={cn("flex gap-2", className)}>
      {/* Input field for typing */}
      <Input
        type="text"
        placeholder="dd/mm/aaaa"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        disabled={disabled}
        className="flex-1"
        maxLength={10}
      />
      
      {/* Calendar button */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            disabled={disabled}
            className="shrink-0"
          >
            <CalendarIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleCalendarSelect}
            initialFocus
            locale={ptBR}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}