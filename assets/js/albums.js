const cl = console.log;

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const ALBUM_URL = `${BASE_URL}/albums`;

const albumForm = document.getElementById('albumForm');
const addAlbumBtn = document.getElementById('addAlbumBtn');
const updateAlbumBtn = document.getElementById('updateAlbumBtn');
const titleControl = document.getElementById('title');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');

let albumArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
        showConfirmButton: false
    });
}

fetchalbums();

function createAlbumCards(arr) {
    const albumContainer = document.getElementById('albumContainer');

    let result = '';

    arr.forEach(album => {
        result += `
        <div class="col-md-3 mb-3" id="${album.id}">
            <div class="card h-100">

                <div class="card-header">
                    <h5>${album.title}</h5>
                </div>

                <div class="card-body">
                    <h6>Album ID : ${album.id}</h6>
                    <p>User ID : ${album.userId}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>
                </div>

            </div>
        </div>`;
    });

    albumContainer.innerHTML = result;
}

function fetchalbums() {

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open("GET", ALBUM_URL);

    xhr.send();

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let data = JSON.parse(xhr.response);

            albumArr = data;

            createAlbumCards(data.reverse());

        } else {

            snackbar('Failed to Fetch Albums', 'error');
        }
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Something went wrong', 'error');
    };
}

function onAlbumSubmit(eve) {

    eve.preventDefault();

    let ALBUM_OBJ = {
        title: titleControl.value,
        userId: userIdControl.value
    };

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open('POST', ALBUM_URL);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(JSON.stringify(ALBUM_OBJ));

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            albumForm.reset();

            let col = document.createElement('div');

            col.className = 'col-md-3 mb-3';

            col.id = res.id;
col.innerHTML = `
<div class="card h-100">

    <div class="card-header">
        <h5>${ALBUM_OBJ.title}</h5>
    </div>

    <div class="card-body">
        <h6>Album ID : ${res.id}</h6>
        <p>User ID : ${ALBUM_OBJ.userId}</p>
    </div>

    <div class="card-footer d-flex justify-content-between">

        <button onclick="onEdit(this)"
            class="btn btn-sm btn-outline-primary">
            Edit
        </button>

        <button onclick="onRemove(this)"
            class="btn btn-sm btn-outline-danger">
            Remove
        </button>

    </div>

</div>`;

            document.getElementById('albumContainer').prepend(col);

            snackbar('Album Added Successfully', 'success');

        } else {

            snackbar('Failed to Add Album', 'error');
        }
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Something went wrong', 'error');
    };
}

function onEdit(ele) {

    spinner.classList.remove('d-none');

    let EDIT_ID = ele.closest('.col-md-3').id;

    localStorage.setItem('EDIT_ID', EDIT_ID);

    let EDIT_URL = `${ALBUM_URL}/${EDIT_ID}`;

    let xhr = new XMLHttpRequest();

    xhr.open("GET", EDIT_URL);

    xhr.send();

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let EDIT_OBJ = JSON.parse(xhr.response);

            titleControl.value = EDIT_OBJ.title;
            userIdControl.value = EDIT_OBJ.userId;

            addAlbumBtn.classList.add('d-none');
            updateAlbumBtn.classList.remove('d-none');

        } else {

            snackbar('Failed to Fetch Album', 'error');
        }
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Something went wrong', 'error');
    };
}

function onAlbumUpdate() {

    spinner.classList.remove('d-none');

    let UPDATE_ID = localStorage.getItem('EDIT_ID');

    if (!UPDATE_ID) {
        spinner.classList.add('d-none');
        snackbar('Please click Edit first', 'error');
        return;
    }

    let UPDATE_URL = `${ALBUM_URL}/${UPDATE_ID}`;

    let UPDATED_OBJ = {
        id: UPDATE_ID,
        title: titleControl.value,
        userId: userIdControl.value
    };

    let xhr = new XMLHttpRequest();

    xhr.open('PATCH', UPDATE_URL);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(JSON.stringify(UPDATED_OBJ));

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let col = document.getElementById(UPDATE_ID);

            if (!col) {
                snackbar('Album card not found', 'error');
                return;
            }

           let heading = col.querySelector('.card-header h5');
           let albumId = col.querySelector('.card-body h6');
           let para = col.querySelector('.card-body p');

    if (heading) {
    heading.innerText = UPDATED_OBJ.title;
    }

    if (albumId) {
    albumId.innerText = `Album ID : ${UPDATED_OBJ.id}`;
    }

    if (para) {
    para.innerText = `User ID : ${UPDATED_OBJ.userId}`;
    }

            albumForm.reset();

            addAlbumBtn.classList.remove('d-none');
            updateAlbumBtn.classList.add('d-none');

            localStorage.removeItem('EDIT_ID');

            snackbar('Album Updated Successfully', 'success');

        } else {

            snackbar('Failed to Update Album', 'error');
        }
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Something went wrong', 'error');
    };
}

function onRemove(ele) {

    let REMOVE_ID = ele.closest('.col-md-3').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'You want to delete this Album!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete it!'
    }).then((result) => {

        if (result.isConfirmed) {

            spinner.classList.remove('d-none');

            let REMOVE_URL = `${ALBUM_URL}/${REMOVE_ID}`;

            let xhr = new XMLHttpRequest();

            xhr.open('DELETE', REMOVE_URL);

            xhr.send();

            xhr.onload = function () {

                spinner.classList.add('d-none');

                if (xhr.status >= 200 && xhr.status <= 299) {

                    ele.closest('.col-md-3').remove();

                    snackbar('Album Deleted Successfully', 'success');

                } else {

                    snackbar('Failed To Delete Album', 'error');
                }
            };

            xhr.onerror = function () {

                spinner.classList.add('d-none');

                snackbar('Something went wrong', 'error');
            };
        }
    });
}

albumForm.addEventListener('submit', onAlbumSubmit);
updateAlbumBtn.addEventListener('click', onAlbumUpdate);