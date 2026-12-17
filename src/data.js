const baseUrl = 'https://webinars.webdev.education-services.ru/sp7-api';

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status})`);
    }
    return response.json();
}

export function initData(apiUrl = baseUrl) {
    let indexesRequest;
    let lastRequest;

    function getIndexes() {
        indexesRequest ??= Promise.all([
            fetchJson(`${apiUrl}/sellers`),
            fetchJson(`${apiUrl}/customers`)
        ]).then(([sellers, customers]) => ({sellers, customers}))
            .catch(error => {
                indexesRequest = undefined;
                throw error;
            });
        return indexesRequest;
    }

    async function loadRecords(url) {
        const [{sellers, customers}, {total, items}] = await Promise.all([
            getIndexes(),
            fetchJson(url)
        ]);
        return {
            total,
            items: items.map(item => ({
                id: item.receipt_id,
                date: item.date,
                seller: sellers[item.seller_id] ?? item.seller_id,
                customer: customers[item.customer_id] ?? item.customer_id,
                total: item.total_amount
            }))
        };
    }

    function getRecords(query, isUpdated = false) {
        const params = new URLSearchParams(query);
        params.sort();
        const key = params.toString();
        if (!isUpdated && lastRequest?.key === key) {
            return lastRequest.result;
        }

        const result = loadRecords(`${apiUrl}/records?${key}`).catch(error => {
            if (lastRequest?.result === result) {
                lastRequest = undefined;
            }
            throw error;
        });
        lastRequest = {key, result};
        return result;
    }

    return {getIndexes, getRecords};
}
