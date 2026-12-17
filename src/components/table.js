import {cloneTemplate} from "../lib/utils.js";

/**
 * Инициализирует таблицу и вызывает коллбэк при любых изменениях и нажатиях на кнопки
 *
 * @param {Object} settings
 * @param {(action: HTMLButtonElement | Event | undefined) => void} onAction
 * @returns {{container: Node, elements: *, render: render}}
 */
export function initTable(settings, onAction) {
    const {tableTemplate, rowTemplate, before, after} = settings;
    const root = cloneTemplate(tableTemplate);

    // @todo: #1.2 —  вывести дополнительные шаблоны до и после таблицы
    [...before].reverse().forEach(subName => {
        root[subName] = cloneTemplate(subName);
        root.container.prepend(root[subName].container);
    });
    after.forEach(subName => {
        root[subName] = cloneTemplate(subName);
        root.container.append(root[subName].container);
    });

    let inputTimer;
    const dispatch = (action) => {
        clearTimeout(inputTimer);
        onAction(action);
    };

    root.container.addEventListener('input', event => {
        if (event.target.matches('input[type="text"]')) {
            clearTimeout(inputTimer);
            inputTimer = setTimeout(dispatch, 250);
        }
    });
    root.container.addEventListener('change', () => dispatch());
    root.container.addEventListener('reset', event => {
        clearTimeout(inputTimer);
        setTimeout(() => dispatch(event));
    });
    root.container.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches('input[type="text"]')) {
            event.preventDefault();
            dispatch();
        }
    });
    root.container.addEventListener('submit', event => {
        event.preventDefault();
        dispatch(event.submitter);
    });

    const render = (data) => {
        // @todo: #1.1 — преобразовать данные в массив строк на основе шаблона rowTemplate
        const nextRows = data.map(item => {
            const row = cloneTemplate(rowTemplate);
            Object.keys(item).forEach(key => {
                const element = row.elements[key];
                if (element) {
                    if (element.matches('input, select, textarea')) {
                        element.value = item[key];
                    } else {
                        element.textContent = item[key];
                    }
                }
            });
            return row.container;
        });
        root.elements.rows.replaceChildren(...nextRows);
    };

    return {...root, render};
}
