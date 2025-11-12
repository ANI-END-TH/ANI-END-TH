import { normalizeThai } from './utils.js';

/**
 * Updates the live search dropdown.
 * @param {string} query 
 * @param {HTMLElement} dropdownEl 
 * @param {Array<object>} allShowsForSearch - Array of {id, title} for search
 * @param {Array<object>} historyItems - Array of history items
 */
export function updateSearchDropdown(query, dropdownEl, allShowsForSearch, historyItems) {
    const normalizedQuery = normalizeThai(query).toLowerCase().trim();
    dropdownEl.innerHTML = '';
    
    if (!allShowsForSearch || allShowsForSearch.length === 0) {
         dropdownEl.innerHTML = '<a class="block p-3 text-sm text-gray-400">กำลังโหลดข้อมูลอนิเมะ...</a>';
         dropdownEl.classList.remove('hidden');
         return;
    }

    if (normalizedQuery.length < 2) {
        dropdownEl.classList.add('hidden');
        return;
    }
    
    const results = allShowsForSearch
        .filter(s => normalizeThai(s.title).toLowerCase().includes(normalizedQuery))
        .slice(0, 10); 
        
    if (results.length === 0) {
        dropdownEl.innerHTML = '<a class="block p-3 text-sm text-gray-400">ไม่พบผลลัพธ์</a>';
        dropdownEl.classList.remove('hidden');
        return;
    }
    
    results.forEach(show => {
        const item = document.createElement('a');
        const historyItem = historyItems.find(h => h.showId === show.id);
        const targetUrl = historyItem 
            ? `player.html?id=${show.id}&ep_id=${historyItem.lastWatchedEpisodeId}` 
            : `player.html?id=${show.id}`;
        item.href = targetUrl;
        
        item.className = 'search-dropdown-item block p-3 text-sm font-medium text-gray-200';
        
        const highlightedTitle = show.title.replace(new RegExp(`(${query})`, 'gi'), '<span class="text-green-500 font-bold">$1</span>');
        item.innerHTML = highlightedTitle;
        dropdownEl.appendChild(item);
    });
    dropdownEl.classList.remove('hidden');
}

/**
 * Handles search submission, redirects to grid.html.
 * @param {string} query 
 * @param {HTMLElement} searchDropdown - Desktop dropdown
 * @param {HTMLElement} mobileSearchDropdown - Mobile dropdown
 * @param {HTMLElement} mobileSearchBar - Mobile search bar wrapper (to hide it)
 */
export function handleSearchSubmit(query, searchDropdown, mobileSearchDropdown, mobileSearchBar) {
     if (searchDropdown) searchDropdown.classList.add('hidden');
     if (mobileSearchDropdown) mobileSearchDropdown.classList.add('hidden');
     if (mobileSearchBar) mobileSearchBar.style.display = 'none'; 
     
     if (!query || query.trim().length < 1) return;
     
     window.location.href = `grid.html?search=${encodeURIComponent(query)}`;
}