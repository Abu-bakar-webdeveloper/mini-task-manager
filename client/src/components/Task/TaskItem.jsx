"use client"

import { useState } from "react"
import api from "../../services/api.js"

const TaskItem = ({ task, onStatusChange, onDragStart, onTouchStart, onTouchMove, onTouchEnd, isDragging }) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const statusOptions = [
    { value: "todo", label: "To Do", color: "bg-gray-100 text-gray-800" },
    { value: "inprogress", label: "In Progress", color: "bg-blue-100 text-blue-800" },
    { value: "done", label: "Done", color: "bg-green-100 text-green-800" },
  ]

  const priorityColors = {
    low: "bg-green-100 text-green-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-red-100 text-red-800",
  }

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return

    setIsDeleting(true)
    try {
      await api.delete(`/tasks/${task._id}`)
    } catch (error) {
      console.error("Error deleting task:", error)
      alert("Failed to delete task")
    } finally {
      setIsDeleting(false)
    }
  }

  const getStatusColor = (status) => {
    const option = statusOptions.find((opt) => opt.value === status)
    return option ? option.color : "bg-gray-100 text-gray-800"
  }

  const formatDate = (dateString) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString()
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done"

  return (
    <div
      className={`task-item bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-4 hover:shadow-xl hover:border-violet-500/50 transition-all duration-200 cursor-move ${
        isOverdue ? "border-red-500/70 bg-red-900/20" : ""
      } ${isDragging ? "opacity-50 scale-95 border-violet-500" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task._id)}
      onTouchStart={() => onTouchStart && onTouchStart(task._id)}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-white text-sm line-clamp-2">{task.title}</h4>
        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(task.status)}`}>
          {statusOptions.find((opt) => opt.value === task.status)?.label}
        </span>
      </div>

      {task.description && <p className="text-slate-300 text-xs mb-3 line-clamp-2">{task.description}</p>}

      <div className="flex items-center justify-between mb-3">
        {task.priority && (
          <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </span>
        )}

        {task.dueDate && (
          <span className={`text-xs ${isOverdue ? "text-red-400 font-semibold" : "text-slate-400"}`}>
            📅 {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className="text-xs bg-slate-700 border border-slate-600 rounded px-2 py-1 text-white focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 transition-colors duration-200"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-red-400 hover:text-red-300 disabled:opacity-50 p-1 transition duration-200 hover:bg-red-900/30 rounded"
          title="Delete task"
        >
          {isDeleting ? (
            <svg className="animate-spin h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

export default TaskItem
