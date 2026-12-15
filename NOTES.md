# Week 9 · Day 4: Pagination & Infinite Scroll

## Activity: Three ways to browse 194 products

The app uses DummyJSON products and loads them in batches of 12. The total is 194 products, so numbered pagination has 17 pages: 16 pages of 12 products and a final page of 2.

### 1. Numbered pagination

- **How it works:** The current page determines the `skip` offset. For example, page 2 requests 12 products starting after the first 12.
- **React Query:** Each page has its own query key. `keepPreviousData` keeps the current products visible while the next page loads, and the next page is prefetched.
- **URL:** The page is stored in the `page` query parameter. I confirmed that selecting page 2 updates the URL and browser Back returns to page 1.
- **Advantage:** I can jump to a specific page, revisit it, or share its URL.
- **Problem:** Browsing requires clicking between pages, and the user must choose a page.

### 2. Load more

- **How it works:** `useInfiniteQuery` loads the first 12 products. The button requests the next batch and appends it to the existing list.
- **Progress:** The page shows how many products have loaded out of 194.
- **Advantage:** The user controls when more products load, and the list remains continuous.
- **Problem:** Reaching products further down requires repeated clicks, and returning to a particular item can take scrolling.

### 3. Infinite scroll

- **How it works:** `useInfiniteQuery` loads more products when an `IntersectionObserver` sentinel approaches the viewport.
- **Fallback:** A “Load more” button is available while more products remain. It is hidden once all products have loaded.
- **Advantage:** Browsing continues naturally without clicking for each batch.
- **Problem:** It can be harder to return to a particular product or reach the page footer. Automatic loading can also make it easy to lose your place.
- **Observed:** Products loaded automatically as I scrolled. At the end, the page showed “You’ve seen all the products,” so the fallback button was no longer needed.

## Pagination API notes

DummyJSON uses offset-style pagination with `limit` and `skip`:

```text
GET /products?limit=12&skip=12
```

For a one-based page number:

```text
skip = (page - 1) * limit
totalPages = Math.ceil(total / limit)
```

Offset pagination can jump to a page, but inserts or removals in changing data can shift results. Cursor pagination requests items after a cursor and is often better for frequently changing feeds, but it does not naturally support jumping to an arbitrary page.

## Pattern choice

- Use **numbered pagination** for search results, tables, and product catalogs where users may want to revisit or compare specific pages.
- Use **Load more** when a continuous list is useful but users should control when it grows.
- Use **infinite scroll** for feed-style browsing where uninterrupted scrolling matters.

## Accessibility and responsive check

The numbered pagination uses a labeled navigation region and marks the current page. The infinite-scroll page should keep its “Load more” fallback available while more products remain.

I tested the pages in a desktop browser. A phone-sized layout check is still to be done.