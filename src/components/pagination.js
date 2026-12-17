import {getPages} from '../lib/utils.js';

export function initPagination(elements, createPage) {
    const {pages, fromRow, toRow, totalRows, firstPage, previousPage, nextPage, lastPage} = elements;
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    pages.replaceChildren();

    let pageCount = 0;
    let previousCriteria;

    function applyPagination(query, state, action) {
        const limit = state.rowsPerPage;
        const criteria = new URLSearchParams({...query, limit}).toString();
        let page = state.page;

        if (criteria !== previousCriteria) {
            page = 1;
            previousCriteria = criteria;
        } else {
            switch (action?.name) {
                case 'prev': page -= 1; break;
                case 'next': page += 1; break;
                case 'first': page = 1; break;
                case 'last': page = pageCount; break;
            }
            page = Math.max(1, Math.min(page, pageCount));
        }

        return {...query, limit, page};
    }

    function updatePagination(total, {page, limit}) {
        pageCount = Math.ceil(total / limit);
        const visiblePages = getPages(page, pageCount, 5);
        pages.replaceChildren(...visiblePages.map(pageNumber =>
            createPage(pageTemplate.cloneNode(true), pageNumber, pageNumber === page)
        ));

        fromRow.textContent = total ? (page - 1) * limit + 1 : 0;
        toRow.textContent = Math.min(page * limit, total);
        totalRows.textContent = total;
        firstPage.disabled = previousPage.disabled = page <= 1;
        nextPage.disabled = lastPage.disabled = page >= pageCount;
    }

    return {applyPagination, updatePagination};
}
