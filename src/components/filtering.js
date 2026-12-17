export function initFiltering(elements) {
    function updateIndexes(indexes) {
        for (const [field, index] of Object.entries(indexes)) {
            const select = elements[field];
            const options = Object.values(index).map(name => new Option(name, name));
            select.replaceChildren(select.options[0], ...options);
        }
    }

    function applyFiltering(query, state, action) {
        if (action?.name === 'clear') {
            action.parentElement.querySelector('input').value = '';
            state[action.dataset.field] = '';
        }

        const filters = {};
        for (const element of Object.values(elements)) {
            if (element.matches('input, select')) {
                const value = state[element.name]?.trim();
                if (value) {
                    filters[`filter[${element.name}]`] = value;
                }
            }
        }
        return {...query, ...filters};
    }

    return {updateIndexes, applyFiltering};
}
