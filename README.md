Star Wars Task Manager Dashboard

A React-based task management dashboard inspired by a Star Wars command center theme.
The application allows users to create, manage, and analyze tasks through an interactive and animated interface built entirely with React Hooks and custom CSS.

The project focuses on state management, derived data computation, reusable components, UI theming, and performance optimization using modern React patterns.

Overview

This dashboard provides:

Full CRUD task management

List view and Kanban board view

Analytics dashboard

Dark and light theme toggle

LocalStorage persistence

Advanced filtering and sorting

Character-based task assignment system

All data is stored locally in the browser using LocalStorage. No backend is required.

Core Functionality

Users can:

Create new tasks

Edit existing tasks

Delete tasks

Update task status

Assign priorities (Low, Medium, High, Critical)

Set due dates

Assign factions

Assign characters

The application calculates:

Total tasks

Completed tasks

In-progress tasks

Critical tasks

Overdue tasks

Completion percentage

Views
Tasks View

Displays tasks in a responsive grid layout with filters for:

Status

Priority

Search

Sorting by due date, priority, or creation date

Kanban Board

Tasks are organized into three columns:

To Do

In Progress

Completed

Status can be updated directly within the board.

Analytics Dashboard

Provides visual insights including:

Priority distribution

Character assignments

Faction breakdown

Completion rate

Technical Stack

React

useState

useEffect

useMemo

useCallback

useRef

LocalStorage

Custom CSS animations

No UI framework or component library was used. The UI and animation system are built from scratch.

State Management

The application makes extensive use of:

useMemo for filtered and sorted task calculations

useCallback for optimized function handling

useRef for notification timer control

Derived state for statistics calculations

A custom useLocalStorage hook for persistence

Installation

Clone the repository:

git clone https://github.com/mishraSakhi/Star-wars-task-manager-dashboard.git
cd Star-wars-task-manager-dashboard

Install dependencies:

npm install

Run locally:

npm start

The application runs at:

http://localhost:3000
Project Structure

The application is structured around modular React components including:

GlobalCSS

TaskCard

TaskForm

KanbanBoard

AnalyticsView

CharacterShowcase

StatCard

DeleteConfirm

Toast

All logic is maintained in a single structured file for simplicity and clarity.

Persistence

Tasks and theme preferences are saved in LocalStorage using:

sw_tasks_v3

sw_dark_mode

No external database is used.

Purpose

This project demonstrates:

Advanced React Hooks usage

Component composition

UI state derivation

Performance optimization

Theme abstraction

Interactive dashboard design

It serves as a portfolio-level frontend project focused on architecture and user experience rather than simple CRUD implementation.
