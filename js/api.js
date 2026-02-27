// здесь храню адрес фейкового API (JSONPlaceholder), к которому буду обращаться
const API_URL = "https://jsonplaceholder.typicode.com/todos";

// функция получает 10 задач с сервера через GET-запрос
// async/await делает функцию асинхронной, программа не зависает пока ждёт ответ
// если сервер вернул ошибку, выбрасываю её, если всё ок, возвращаю массив задач
export async function fetchSampleTasks() {
  const res = await fetch(`${API_URL}?_limit=10`); // _limit=10 ограничивает выдачу
  if (!res.ok) throw new Error("Ошибка сервера");
  return await res.json(); // преобразую ответ в массив
}

// функция создаёт новую задачу на сервере через POST-запрос
// в headers говорю серверу что отправляю JSON
// в body передаю поля задачи title, completed и userId
export async function createTaskOnServer(text) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: text, completed: false, userId: 1 }),
  });
  return await res.json();
}

// функция частично обновляет задачу через PATCH
// PATCH в отличие от PUT не заменяет объект целиком, а меняет только нужные поля
// здесь обновляю только статус completed по id задачи
export async function updateTaskOnServer(id, completed) {
  await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
}

// функция удаляет задачу на сервере по id через DELETE-запрос
export async function deleteTaskOnServer(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
}
