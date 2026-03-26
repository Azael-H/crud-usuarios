const API_URL = '/api/usuarios';

let isEditing = false;

// Cargar usuarios al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadUsuarios();
    
    document.getElementById('userForm').addEventListener('submit', saveUsuario);
    document.getElementById('cancelBtn').addEventListener('click', cancelEdit);
});

// Cargar todos los usuarios
async function loadUsuarios() {
    try {
        const response = await fetch(API_URL);
        const usuarios = await response.json();
        displayUsuarios(usuarios);
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        document.getElementById('usuariosBody').innerHTML = 
            '<tr><td colspan="6" class="text-center">Error al cargar usuarios</td></tr>';
    }
}

// Mostrar usuarios en la tabla
function displayUsuarios(usuarios) {
    const tbody = document.getElementById('usuariosBody');
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay usuarios registrados</td></tr>';
        return;
    }
    
    tbody.innerHTML = usuarios.map(usuario => `
        <tr>
            <td>${usuario.id}</td>
            <td>${escapeHtml(usuario.nombre)}</td>
            <td>${escapeHtml(usuario.email)}</td>
            <td>${usuario.edad || '-'}</td>
            <td>${escapeHtml(usuario.telefono) || '-'}</td>
            <td>
                <button class="btn btn-edit" onclick="editUsuario(${usuario.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-delete" onclick="deleteUsuario(${usuario.id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        </tr>
    `).join('');
}

// Guardar usuario (crear o actualizar)
async function saveUsuario(e) {
    e.preventDefault();
    
    const id = document.getElementById('userId').value;
    const usuario = {
        nombre: document.getElementById('nombre').value,
        email: document.getElementById('email').value,
        edad: document.getElementById('edad').value || null,
        telefono: document.getElementById('telefono').value
    };
    
    try {
        let response;
        if (isEditing && id) {
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(usuario)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(usuario)
            });
        }
        
        if (response.ok) {
            resetForm();
            loadUsuarios();
            alert(isEditing ? 'Usuario actualizado' : 'Usuario creado');
        } else {
            const error = await response.json();
            alert('Error: ' + error.error);
        }
    } catch (error) {
        console.error('Error al guardar:', error);
        alert('Error al guardar el usuario');
    }
}

// Editar usuario
async function editUsuario(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const usuario = await response.json();
        
        document.getElementById('userId').value = usuario.id;
        document.getElementById('nombre').value = usuario.nombre;
        document.getElementById('email').value = usuario.email;
        document.getElementById('edad').value = usuario.edad || '';
        document.getElementById('telefono').value = usuario.telefono || '';
        
        document.getElementById('formTitle').textContent = 'Editar Usuario';
        isEditing = true;
        
        // Scroll al formulario
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error al editar:', error);
        alert('Error al cargar los datos del usuario');
    }
}

// Eliminar usuario
async function deleteUsuario(id) {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadUsuarios();
            alert('Usuario eliminado');
        } else {
            alert('Error al eliminar usuario');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el usuario');
    }
}

// Cancelar edición
function cancelEdit() {
    resetForm();
}

// Resetear formulario
function resetForm() {
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('formTitle').textContent = 'Agregar Usuario';
    isEditing = false;
}

// Escapar HTML para evitar XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}