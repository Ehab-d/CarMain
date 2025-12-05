document.addEventListener('DOMContentLoaded', () => {
    const carTableBody = document.getElementById('carTableBody');
    const carFormModal = document.getElementById('carFormModal');
    const closeModalBtn = carFormModal.querySelector('.close-button');
    const openCarModalBtn = document.getElementById('openCarModalBtn');

    const modalCarIdInput = document.getElementById('modalCarId');
    const modalCarNumberInput = document.getElementById('modalCarNumber');
    const modalOdometerInput = document.getElementById('modalOdometer');
    const modalOilChangeDateInput = document.getElementById('modalOilChangeDate');
    const modalTiresInput = document.getElementById('modalTires');
    const modalRepairsInput = document.getElementById('modalRepairs');
    const modalNotesInput = document.getElementById('modalNotesInput'); /* New */
    const modalAddOrUpdateCarBtn = document.getElementById('modalAddOrUpdateCar');
    const modalClearFormBtn = document.getElementById('modalClearForm');
    const modalCloseFormBtn = document.getElementById('modalCloseForm'); /* New */

    const importBtn = document.getElementById('importBtn');
    const exportBtn = document.getElementById('exportBtn');
    const importFile = document.getElementById('importFile');
    const searchInput = document.getElementById('searchInput'); /* New */

    let cars = getCarsFromLocalStorage();

    function getCarsFromLocalStorage() {
        const storedCars = localStorage.getItem('cars');
        if (storedCars) {
            const parsedCars = JSON.parse(storedCars);
            // Ensure all cars have a notes property, initialize if missing
            return parsedCars.map(car => ({ ...car, notes: car.notes || '' }));
        } else {
            // Pre-populate with default cars if localStorage is empty
            const defaultCars = [
                { id: '9826', carNumber: '9826', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' },
                { id: '9827', carNumber: '9827', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' },
                { id: '9712', carNumber: '9712', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' },
                { id: '9715', carNumber: '9715', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' },
                { id: '9714', carNumber: '9714', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' },
                { id: '9687', carNumber: '9687', odometer: '', oilChangeDate: '', tires: '', repairs: '', notes: '' }
            ];
            localStorage.setItem('cars', JSON.stringify(defaultCars));
            return defaultCars;
        }
    }

    function saveCarsToLocalStorage() {
        localStorage.setItem('cars', JSON.stringify(cars));
    }

    function renderCarTable(filteredCars = cars) {
        carTableBody.innerHTML = '';
        if (filteredCars.length === 0) {
            carTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 20px;">لا توجد سيارات مطابقة لبحثك.</td></tr>`;
            return;
        }
        filteredCars.forEach(car => {
            const row = carTableBody.insertRow();
            row.dataset.id = car.id;

            row.innerHTML = `
                <td data-label="رقم السيارة:">${car.carNumber}</td>
                <td data-label="عداد الزيت:">${car.odometer}</td>
                <td data-label="ميعاد تغييره:">${car.oilChangeDate}</td>
                <td data-label="إطارات:">${car.tires}</td>
                <td data-label="إصلاحات:">${car.repairs}</td>
                <td data-label="ملاحظات:">
                    <div class="notes-content">${car.notes}</div>
                    <div class="action-buttons">
                        <button class="btn edit" data-id="${car.id}"><i class="fas fa-edit"></i></button>
                        <button class="btn delete" data-id="${car.id}"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            `;
        });

        attachEventListenersToButtons();
    }

    function filterCars() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const filtered = cars.filter(car => 
            car.carNumber.toLowerCase().includes(searchTerm)
        );
        renderCarTable(filtered);
    }

    function attachEventListenersToButtons() {
        document.querySelectorAll('.btn.edit').forEach(button => {
            button.onclick = (event) => openEditModal(event.target.dataset.id);
        });

        document.querySelectorAll('.btn.delete').forEach(button => {
            button.onclick = (event) => deleteCar(event.target.dataset.id);
        });
    }

    function openModal() {
        carFormModal.classList.add('show');
    }

    function closeModal() {
        carFormModal.classList.remove('show');
        clearForm(); // Clear form on close
    }

    function clearForm() {
        modalCarIdInput.value = '';
        modalCarNumberInput.value = '';
        modalOdometerInput.value = '';
        
        // Set default oil change date to current month and year, default to 01 day
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear().toString();
        const currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // Month is 0-indexed
        const defaultDay = '01'; // Default to the first day of the month
        modalOilChangeDateInput.value = `${currentYear}-${currentMonth}-${defaultDay}`;

        modalTiresInput.value = '';
        modalRepairsInput.value = '';
        modalNotesInput.value = '';
        modalAddOrUpdateCarBtn.innerHTML = '<i class="fas fa-plus"></i> إضافة سيارة';
    }

    function addOrUpdateCar() {
        const carNumber = modalCarNumberInput.value.trim();
        const odometer = modalOdometerInput.value.trim();
        const oilChangeDate = modalOilChangeDateInput.value.trim();
        const tires = modalTiresInput.value.trim();
        const repairs = modalRepairsInput.value.trim();
        const notes = modalNotesInput.value.trim(); /* New */

        if (!carNumber || !odometer) {
            alert('الرجاء إدخال رقم السيارة و عداد الزيت.');
            return;
        }

        if (modalCarIdInput.value) {
            // Update existing car
            cars = cars.map(car => 
                car.id === modalCarIdInput.value 
                ? { ...car, carNumber, odometer, oilChangeDate, tires, repairs, notes } 
                : car
            );
        } else {
            // Add new car
            const newCar = {
                id: Date.now().toString(),
                carNumber,
                odometer,
                oilChangeDate,
                tires,
                repairs,
                notes /* New */
            };
            cars.push(newCar);
        }
        saveCarsToLocalStorage();
        renderCarTable();
        closeModal(); // Close modal after saving
    }

    function openEditModal(id) {
        const car = cars.find(c => c.id === id);
        if (car) {
            modalCarIdInput.value = car.id;
            modalCarNumberInput.value = car.carNumber;
            modalOdometerInput.value = car.odometer;
            modalOilChangeDateInput.value = car.oilChangeDate;
            modalTiresInput.value = car.tires;
            modalRepairsInput.value = car.repairs;
            modalNotesInput.value = car.notes; /* New */
            modalAddOrUpdateCarBtn.innerHTML = '<i class="fas fa-save"></i> حفظ التعديلات';
            openModal();
        }
    }

    function deleteCar(id) {
        if (confirm('هل أنت متأكد أنك تريد حذف هذه السيارة؟')) {
            cars = cars.filter(car => car.id !== id);
            saveCarsToLocalStorage();
            renderCarTable();
            clearForm();
        }
    }

    function exportData() {
        const dataStr = JSON.stringify(cars, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'car_maintenance_data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function importData(event) {
        const file = event.target.files[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedCars = JSON.parse(e.target.result);
                if (Array.isArray(importedCars)) {
                    cars = importedCars;
                    saveCarsToLocalStorage();
                    renderCarTable();
                    alert('تم استيراد البيانات بنجاح!');
                } else {
                    alert('صيغة الملف غير صحيحة. يرجى التأكد من أنه ملف JSON يحتوي على مصفوفة سيارات.');
                }
            } catch (error) {
                alert('حدث خطأ أثناء قراءة الملف: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    // Event Listeners
    openCarModalBtn.addEventListener('click', () => {
        clearForm(); // Clear form before opening for new entry
        openModal();
    });
    closeModalBtn.addEventListener('click', closeModal);
    modalAddOrUpdateCarBtn.addEventListener('click', addOrUpdateCar);
    modalClearFormBtn.addEventListener('click', clearForm);
    modalCloseFormBtn.addEventListener('click', closeModal); /* New */

    // Close modal if user clicks outside of it
    window.addEventListener('click', (event) => {
        if (event.target === carFormModal) {
            closeModal();
        }
    });

    exportBtn.addEventListener('click', exportData);
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importData);

    searchInput.addEventListener('input', filterCars); /* New */

    // Initial render
    renderCarTable();
});
