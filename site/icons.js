// ไอคอนเส้นที่ใช้ในเดโม component
const I = {
  list: '<path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>', board: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M12 5v14"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', inbox: '<path d="M4 13l3-8h10l3 8v6H4zM4 13h5l1 3h4l1-3h5"/>', folder: '<path d="M4 6h6l2 3h8v10H4z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.5 6.5l2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>', find: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.6-4.6"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.3 10.9l6.4-3.7M8.3 13.1l6.4 3.7"/>', trip: '<path d="M4 7l5-2 6 2 5-2v12l-5 2-6-2-5 2zM9 5v12M15 7v12"/>', bold: '<path d="M8 5h5a3.4 3.4 0 0 1 0 7H8zM8 12h6a3.5 3.5 0 0 1 0 7H8z"/>', italic: '<path d="M11 5h6M7 19h6M14 5l-4 14"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', up: '<path d="M12 16V5M8 9l4-4 4 4M5 15v4h14v-4"/>',
};
export const icon = n => `<svg class="feel-icon" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
