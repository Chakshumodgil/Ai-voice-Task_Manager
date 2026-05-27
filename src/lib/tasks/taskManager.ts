export interface Task {
  id: string;
  title: string;
  time: string;
  date: string;
  createdAt: number;
}

// ---------- GET ----------
// Safely pulls persistent task objects out of the browser's local storage environment
export const getTasks = (): Task[] => {
  if (typeof window === "undefined") return [];

  const data = localStorage.getItem("tasks");
  return data ? JSON.parse(data) : [];
};

// ---------- SAVE ----------
// Writes updated task list configurations directly into the storage string layout
export const saveTasks = (tasks: Task[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("tasks", JSON.stringify(tasks));
};

// ---------- CREATE ----------
// Generates a brand new unique task entry payload and commits it to memory
export const createTask = (
  title: string,
  time: string,
  date: string = "today"
): Task => {
  const tasks = getTasks();

  const newTask: Task = {
    id: crypto.randomUUID(), // Generates an un-guessable unique identifier string key
    title,
    time,
    date,
    createdAt: Date.now(), // Track creation time for descending order display rendering
  };

  tasks.push(newTask);
  saveTasks(tasks);

  return newTask;
};

// ---------- READ ----------
// Wrapper helper supporting standard data-retrieval read loops
export const readTasks = (): Task[] => {
  return getTasks();
};

// ---------- DELETE ONE ----------
// Filters out a single targeted item by its id and saves the remaining dataset
export const deleteTask = (id: string) => {
  const tasks = getTasks();
  const updated = tasks.filter((t) => t.id !== id);
  saveTasks(updated);
};

// ---------- UPDATE ----------
// Locates a target task card and overlays only changed values safely
export const updateTask = (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): void => {
  if (typeof window === "undefined") return;
  
  const tasks = getTasks();
  const updatedTasks = tasks.map((task) => {
    if (task.id === id) {
      // Cleanly merge updates while preserving fields like 'title' if they aren't explicitly modified
      return {
        ...task,
        ...updates
      };
    }
    return task;
  });
  
  // FIX: Standardized key to "tasks" instead of "voice_tasks"
  saveTasks(updatedTasks);
};

// ---------- CLEAR ALL ----------
// Erases the entire calendar agenda structure block from browser storage cleanly
export const clearAllTasks = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("tasks");
};