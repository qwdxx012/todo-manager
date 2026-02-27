// импортирую функции для работы с LocalStorage и SessionStorage из storage.js
import { loadTasks, saveTasks, loadFilter, saveFilter } from "./storage.js";

// импортирую функции управления состоянием задач из tasks.js
import {
  initializeTasks,
  getTasks,
  addTask,
  toggleTask,
  deleteTask,
  clearCompleted,
  getFilteredTasks,
} from "./tasks.js";

// импортирую функции для запросов к серверу через Fetch API из api.js
import {
  fetchSampleTasks,
  createTaskOnServer,
  updateTaskOnServer,
  deleteTaskOnServer,
} from "./api.js";

// загружаю сохранённый фильтр из SessionStorage, если нет будет "all"
let currentFilter = loadFilter();

// получаю ссылки на все нужные DOM-элементы через getElementById
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const filtersContainer = document.getElementById("filters");
const stats = document.getElementById("stats");
const loadSamplesBtn = document.getElementById("loadSamples");
const clearCompletedBtn = document.getElementById("clearCompleted");

// загружаю задачи из LocalStorage и сразу отрисовываю их на странице
initializeTasks(loadTasks());
renderTasks();

// обработчик события change на списке это делегирование событий
// вместо того чтобы вешать обработчик на каждый чекбокс, вешаю один на родителя
taskList.addEventListener("change", (e) => {
  if (e.target.type !== "checkbox") return; // реагирую только на чекбоксы

  const li = e.target.closest("li"); // нахожу родительский контейнер задачи
  if (!li) return;

  const id = li.dataset.id; // беру id задачи из data-атрибута

  toggleTask(id); // переключаю статус выполнения локально

  // нахожу задачу и синхронизирую изменение с сервером
  const task = getTasks().find((t) => t.id === id);
  if (task) {
    // убираю префикс "server-" чтобы получить числовой id для запроса
    updateTaskOnServer(id.replace("server-", ""), task.completed).catch(() => {});
  }

  saveAndRender();
});

// обработчик клика на список тоже делегирование, ловлю клик по кнопке удаления
taskList.addEventListener("click", (e) => {
  if (!e.target.closest(".delete-btn")) return; // если кликнули не по кнопке выходим

  const li = e.target.closest("li"); // нахожу контейнер задачи
  if (!li) return;

  const id = li.dataset.id;

  deleteTask(id); // удаляю задачу локально
  deleteTaskOnServer(id.replace("server-", "")).catch(() => {}); // и на сервере

  saveAndRender();
});

// обработчик отправки формы срабатывает когда пользователь нажимает "Добавить"
taskForm.addEventListener("submit", async (e) => {
  e.preventDefault(); // отменяю стандартное поведение формы (перезагрузку страницы)

  const text = taskInput.value.trim(); // беру текст и убираю лишние пробелы
  if (!text) return;

  const priority = document.getElementById("prioritySelect").value; // беру приоритет

  addTask(text, priority); // добавляю задачу локально

  // пробую создать задачу на сервере, если не получилось ловлю ошибку
  try {
    await createTaskOnServer(text);
  } catch (err) {
    console.warn("Не удалось сохранить на сервере", err);
  }

  // очищаю форму и сбрасываю приоритет на дефолтный medium
  taskInput.value = "";
  document.getElementById("prioritySelect").value = "medium";

  saveAndRender();
});

// обработчик кнопок фильтра делегирование событий через filtersContainer
filtersContainer.addEventListener("click", (e) => {
  if (!e.target.dataset.filter) return; // если у элемента нет data-filter, выходим

  currentFilter = e.target.dataset.filter; // сохраняю выбранный фильтр
  saveFilter(currentFilter); // записываю фильтр в SessionStorage

  // обновляю активную кнопку classList.toggle добавляет/убирает класс по условию
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === currentFilter);
  });

  renderTasks();
});

// обработчик кнопки "Загрузить с сервера" асинхронный, обращается к JSONPlaceholder
loadSamplesBtn.addEventListener("click", async () => {
  loadSamplesBtn.disabled = true; // блокирую кнопку чтобы не было повторных кликов
  loadSamplesBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Загрузка...`;

  try {
    const data = await fetchSampleTasks(); // жду задачи с сервера

    // делаю Set из текстов существующих задач для проверки дубликатов
    const currentTasks = getTasks();
    const existingTexts = new Set(
      currentTasks.map((t) => t.text.toLowerCase().trim())
    );

    let addedCount = 0; // счётчик добавленных задач

    // перебираю задачи с сервера и добавляю только уникальные
    data.forEach((item) => {
      const norm = item.title.toLowerCase().trim();
      if (!existingTexts.has(norm)) {
        const task = addTask(item.title, "medium"); // добавляю с дефолтным приоритетом
        task.completed = item.completed; // перезаписываю статус как на сервере
        task.id = `server-${item.id}`; // добавляю префикс чтобы отличать серверные задачи
        existingTexts.add(norm);
        addedCount++;
      }
    });

    if (addedCount === 0) {
      alert("Все задачи уже загружены — дубликаты пропущены");
    } else {
      alert(`Добавлено ${addedCount} новых задач`);
    }

    saveAndRender();
  } catch (err) {
    alert("Ошибка загрузки: " + err.message);
  } finally {
    // finally выполняется всегда разблокирую кнопку и возвращаю исходный текст
    loadSamplesBtn.disabled = false;
    loadSamplesBtn.innerHTML = `<i class="fas fa-cloud-download-alt"></i> Загрузить с сервера`;
  }
});

// обработчик кнопки очистки спрашиваю подтверждение и удаляю выполненные
clearCompletedBtn.addEventListener("click", () => {
  if (confirm("Очистить выполненные?")) {
    clearCompleted();
    saveAndRender();
  }
});

// вспомогательная функция сохраняет задачи в LocalStorage и перерисовывает список
function saveAndRender() {
  saveTasks(getTasks());
  renderTasks();
}

// главная функция отрисовки создаёт DOM-элементы для каждой задачи
function renderTasks() {
  const filteredTasks = getFilteredTasks(currentFilter); // беру задачи по текущему фильтру
  taskList.innerHTML = ""; // очищаю список перед новой отрисовкой

  // объект для сопоставления приоритета с цветом полоски
  const priorityColors = {
    high: "bg-red-600",
    medium: "bg-amber-500",
    low: "bg-emerald-600",
  };

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.dataset.id = task.id; // сохраняю id в data-атрибут для последующих кликов
    li.className =
      "group flex rounded-2xl overflow-hidden bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 transition-all cursor-pointer";

    const priorityClass = priorityColors[task.priority] || "bg-zinc-600"; // цвет полоски приоритета

    // формирую HTML разметку задачи с чекбоксом, текстом и кнопкой удаления
    li.innerHTML = `
      <div class="w-2 flex-shrink-0 ${priorityClass}"></div>
      <div class="flex-1 flex items-center gap-4 px-5 py-5">
        <input type="checkbox"
               class="w-6 h-6 accent-emerald-500 cursor-pointer"
               ${task.completed ? "checked" : ""}>
        <div class="flex-1">
          <span class="task-text text-lg ${task.completed ? "task-completed" : ""}">
            ${task.text}
          </span>
        </div>
        <button class="delete-btn text-red-400 hover:text-red-500
                       opacity-0 group-hover:opacity-100 transition pointer-events-auto">
          <i class="fas fa-trash text-xl"></i>
        </button>
      </div>
    `;

    // по двойному клику запускаю редактирование приоритета
    li.addEventListener("dblclick", (e) => {
      if (e.target.type === "checkbox" || e.target.closest(".delete-btn")) return; // игнорирую клик по чекбоксу и удалению
      startPriorityEdit(task, li, li.querySelector(".task-text"));
    });

    taskList.appendChild(li);
  });

  // обновляю статистику внизу — общее количество и выполненные
  const all = getTasks();
  const done = all.filter((t) => t.completed).length;
  stats.textContent = `${all.length} задач • ${done} выполнено`;
}

// функция запускает редактирование приоритета по двойному клику на задачу
function startPriorityEdit(task, li, taskTextElement) {
  const wrapper = taskTextElement.parentElement;

  // создаю выпадающий список select для выбора нового приоритета
  const select = document.createElement("select");
  select.className =
    "ml-3 bg-zinc-800 border border-zinc-600 rounded px-3 py-1.5 text-base text-zinc-100 " +
    "focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 " +
    "min-w-[110px] shadow-sm";

  // добавляю опции: low, medium, high — текущий приоритет делаю выбранным
  ["low", "medium", "high"].forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p;
    opt.textContent = p.charAt(0).toUpperCase() + p.slice(1); // первая буква заглавная
    if (p === task.priority) opt.selected = true;
    select.appendChild(opt);
  });

  // вставляю select сразу после текста задачи через insertAdjacentElement
  taskTextElement.insertAdjacentElement("afterend", select);
  select.focus(); // ставлю фокус чтобы можно было сразу выбирать с клавиатуры

  // функция сохранения: обновляю приоритет если он изменился, убираю select
  const savePriority = () => {
    const newPriority = select.value;
    if (newPriority !== task.priority) {
      task.priority = newPriority;
      saveAndRender();
    }
    select.remove();
  };

  select.addEventListener("change", savePriority); // срабатывает при выборе мышкой
  select.addEventListener("blur", savePriority);   // срабатывает при потере фокуса

  // обработчик клавиатуры: Enter — сохранить, Escape — отменить без сохранения
  select.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      savePriority();
    }
    if (e.key === "Escape") {
      select.remove();
    }
  });
}
