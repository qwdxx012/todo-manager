// константы для ключей хранилища чтобы не было опечаток при обращении к storage
export const STORAGE_KEY = "todo_tasks";
export const FILTER_KEY = "todo_filter";

// загружаю задачи из LocalStorage
// LocalStorage хранит данные постоянно, даже после закрытия браузера
// если данных нет возвращаю пустой массив
export const loadTasks = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : []; // JSON.parse превращает строку обратно в массив
};

// сохраняю задачи в LocalStorage через setItem
// JSON.stringify превращает массив в строку, потому что storage хранит только строки
export const saveTasks = (tasks) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

// загружаю фильтр из SessionStorage
// SessionStorage в отличие от LocalStorage удаляется при закрытии вкладки
// если фильтр не сохранён — возвращаю "all" по умолчанию
export const loadFilter = () => sessionStorage.getItem(FILTER_KEY) || "all";

// сохраняю выбранный фильтр в SessionStorage
export const saveFilter = (filter) => {
  sessionStorage.setItem(FILTER_KEY, filter);
};
