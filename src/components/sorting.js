import {sortMap} from '../lib/sort.js';

export function initSorting(columns) {
    return (query, state, action) => {
        if (action?.name === 'sort') {
            action.dataset.value = sortMap[action.dataset.value];
            for (const column of columns) {
                if (column !== action) {
                    column.dataset.value = 'none';
                }
            }
        }

        const sortedColumn = columns.find(column => column.dataset.value !== 'none');
        if (!sortedColumn) {
            return query;
        }

        const {field, value} = sortedColumn.dataset;
        return {...query, sort: `${field}:${value}`};
    };
}
