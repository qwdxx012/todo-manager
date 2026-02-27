// приватная переменная, храню задачи только здесь, снаружи доступ только через функции
// это называется инкапсуляция, переменная не экспортируется напрямую
let tasks = [];

// инициализирую массив задач через spread-оператор, чтобы не изменять исходный массив
export const initializeTasks = (initialTasks) => {
  tasks = [...initialTasks];
};

// просто возвращаю весь массив задач, используется при отрисовке интерфейса
export const getTasks = () => tasks;

// создаю новую задачу с нужными полями и добавляю в конец массива через push()
// priority по умолчанию "medium" если не передан
export const addTask = (text, priority = "medium") => {
  const task = {
    id: Date.now().toString(),          // уникальный id текущее время в миллисекундах
    text: text.trim(),                  // убираю лишние пробелы по краям
    completed: false,                   // новая задача всегда не выполнена
    priority: priority,                 // приоритет: low / medium / high
    createdAt: new Date().toISOString(), // дата создания в ISO-формате
  };
  tasks.push(task);
  return task;
};

// обновляю приоритет задачи ищу по id, если нашёл то меняю, иначе ничего не делаю
export const updatePriority = (id, newPriority) => {
  const task = tasks.find((t) => t.id === id);
  if (task) task.priority = newPriority;
};

// переключаю статус выполнения: если false станет true и наоборот
export const toggleTask = (id) => {
  const task = tasks.find((t) => t.id === id);
  if (task) task.completed = !task.completed;
};

// удаляю задачу перезаписываю массив без неё через filter
export const deleteTask = (id) => {
  tasks = tasks.filter((t) => t.id !== id);
};

// удаляю все выполненные задачи оставляю только те у которых completed = false
export const clearCompleted = () => {
  tasks = tasks.filter((t) => !t.completed);
};

// возвращаю задачи по выбранному фильтру: active, completed или все
export const getFilteredTasks = (filter) => {
  if (filter === "active") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
};
