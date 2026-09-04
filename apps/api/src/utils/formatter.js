const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function capitalize(str) {
    if (!str) return '-';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export const formatDate = (date) => {
    if (date === null) {
        return '-'
    }

    const dateObj = new Date(date)
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = new Intl.DateTimeFormat('en-US', options).format(dateObj);
    return formattedDate
}

export const formatDateIDN = (date) => {
    if (date === null || date === undefined) {
        return '-'
    }

    const dateObj = new Date(date)
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }

    const formattedDate = new Intl.DateTimeFormat('id-ID', options).format(dateObj)
    return formattedDate
}

export const formatDateWithDayIDN = (date) => {
    const d = date instanceof Date ? date : new Date(date);

    if (isNaN(d.getTime())) {
        return '-'; // or throw, depending on how strict you want this
    }

    const dayName = DAYS_ID[d.getDay()];
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${dayName}, ${day}/${month}/${year}`;
};

export const generateFormattedDateForFileName = () => {
    const date = new Date();
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`
}

export const formatDateShort = (date) => {
    if (date === null) {
        return '-'
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(new Date(date))
}

export const formatStringToNumber = (value) => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    return Number(value).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}