import './fonts/ys-display/fonts.css';
import './style.css';

import {initData} from './data.js';
import {processFormData} from './lib/utils.js';
import {initTable} from './components/table.js';
import {initPagination} from './components/pagination.js';
import {initSorting} from './components/sorting.js';
import {initFiltering} from './components/filtering.js';
import {initSearching} from './components/searching.js';

const api = initData();
let renderVersion = 0;
let indexesRendered = false;

function collectState() {
    const state = processFormData(new FormData(sampleTable.container));
    return {
        ...state,
        rowsPerPage: Number(state.rowsPerPage),
        page: Number(state.page ?? 1)
    };
}

async function render(action) {
    const version = ++renderVersion;
    const state = collectState();
    if (action?.type === 'reset') {
        for (const column of sortableColumns) {
            column.dataset.value = 'none';
        }
    }

    let query = applySearching({}, state);
    query = applyFiltering(query, state, action);
    if (sampleTable.filter.elements.searchByDate.validity.patternMismatch) {
        sampleTable.container.removeAttribute('aria-busy');
        status.textContent = 'Enter a date in YYYY-MM-DD format.';
        return;
    }
    query = applySorting(query, state, action);
    query = applyPagination(query, state, action);

    status.textContent = 'Loading data…';
    sampleTable.container.setAttribute('aria-busy', 'true');

    try {
        const [indexes, records] = await Promise.all([
            api.getIndexes(),
            api.getRecords(query)
        ]);
        if (version !== renderVersion) return;

        let {total, items} = records;
        const availablePage = Math.max(1, Math.ceil(total / query.limit));
        if (query.page > availablePage) {
            query = {...query, page: availablePage};
            if (total) {
                ({total, items} = await api.getRecords(query));
                if (version !== renderVersion) return;
            }
        }

        if (!indexesRendered) {
            updateIndexes({searchBySeller: indexes.sellers});
            indexesRendered = true;
        }

        updatePagination(total, query);
        sampleTable.render(items);
        status.textContent = items.length ? '' : 'No matching records.';
    } catch (error) {
        if (version !== renderVersion) return;
        sampleTable.render([]);
        updatePagination(0, {page: 1, limit: query.limit});
        status.textContent = `Could not load data. ${error.message}. Try again or reload the page.`;
    } finally {
        if (version === renderVersion) {
            sampleTable.container.removeAttribute('aria-busy');
        }
    }
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const sortableColumns = [
    sampleTable.header.elements.sortByDate,
    sampleTable.header.elements.sortByTotal
];
const applySearching = initSearching('search');
const {applyFiltering, updateIndexes} = initFiltering(sampleTable.filter.elements);
const applySorting = initSorting(sortableColumns);
const {applyPagination, updatePagination} = initPagination(
    sampleTable.pagination.elements,
    (element, page, isCurrent) => {
        const input = element.querySelector('input');
        input.value = page;
        input.checked = isCurrent;
        element.querySelector('span').textContent = page;
        element.setAttribute('aria-label', 'Goto page ' + page);
        return element;
    }
);

const appRoot = document.querySelector('#app');
const status = document.createElement('p');
status.setAttribute('role', 'status');
appRoot.append(status, sampleTable.container);
updatePagination(0, {page: 1, limit: collectState().rowsPerPage});

render();
