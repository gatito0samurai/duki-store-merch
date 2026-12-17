function mostrarAlerta(contenedorId, mensaje, tipo = 'success') {
  mostrarToast(mensaje, tipo);
  const el = document.getElementById(contenedorId);
  if (!el) return;
  const clase = tipo === 'error' ? 'alert-danger' : 'alert-success';
  el.innerHTML = `<div class="alert ${clase} py-2 px-3 mb-0 small">${mensaje}</div>`;
  setTimeout(() => {
    el.innerHTML = '';
  }, 3500);
}

function mostrarToast(mensaje, tipo = 'success') {
  let box = document.getElementById('dukiToastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'dukiToastBox';
    box.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:340px;';
    document.body.appendChild(box);
  }
  const toast = document.createElement('div');
  const border = tipo === 'error' ? '#ff2a46' : 'rgba(255,255,255,0.16)';
  const icon = tipo === 'error' ? 'bi-exclamation-triangle-fill text-danger' : 'bi-check-circle-fill text-success';
  toast.style.cssText = `background:#0e0e14;color:#f4f4f6;border:1px solid ${border};border-radius:10px;padding:10px 14px;font-size:0.82rem;display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,0.5);`;
  toast.innerHTML = `<i class="bi ${icon}"></i><span>${mensaje}</span>`;
  box.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function descargarBlob(contenido, nombreArchivo, mimeType) {
  const blob = new Blob([contenido], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escaparXml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Genera archivo Excel (.xls) compatible con Excel y LibreOffice sin CDN
function exportarExcel(nombreArchivo, filas, nombreHoja = 'Inventario') {
  try {
    if (!Array.isArray(filas) || !filas.length) {
      return mostrarToast('No hay datos para exportar a Excel.', 'error');
    }

    const columnas = Object.keys(filas[0]);
    const filaCabecera = `<Row>${columnas.map(col => `<Cell><Data ss:Type="String">${escaparXml(col)}</Data></Cell>`).join('')}</Row>`;
    const filasDatos = filas.map(obj => {
      const celdas = columnas.map(col => {
        const val = obj[col] ?? '';
        const esNum = typeof val === 'number' || (!Number.isNaN(Number(val)) && String(val).trim() !== '');
        const tipo = esNum ? 'Number' : 'String';
        return `<Cell><Data ss:Type="${tipo}">${escaparXml(val)}</Data></Cell>`;
      }).join('');
      return `<Row>${celdas}</Row>`;
    }).join('');

    const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="${escaparXml(nombreHoja.slice(0, 31))}">
    <Table>
      ${filaCabecera}
      ${filasDatos}
    </Table>
  </Worksheet>
</Workbook>`;

    const base = nombreArchivo.replace(/\.(xlsx|xls)$/i, '');
    const archivo = `${base}.xls`;
    descargarBlob(xml, archivo, 'application/vnd.ms-excel;charset=utf-8;');
    mostrarToast(`Descargado: ${archivo}`);
  } catch (err) {
    console.error(err);
    mostrarToast('Error al generar el Excel.', 'error');
  }
}

// Genera archivo PDF (.pdf) con tabla visual y offsets exactos en bytes sin CDN
function exportarPDF(nombreArchivo, titulo, filas) {
  try {
    if (!Array.isArray(filas) || !filas.length) {
      return mostrarToast('No hay datos para exportar a PDF.', 'error');
    }

    const enc = new TextEncoder();
    const esc = (txt) =>
      String(txt ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x20-\x7E]/g, '')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

    const columnas = Object.keys(filas[0]);
    const pageW = 792;
    const pageH = 612;
    const marginX = 32;
    const usableW = pageW - marginX * 2;
    const colW = usableW / Math.max(columnas.length, 1);
    const rowH = 22;

    let ops = '';
    ops += `0.04 0.04 0.06 rg\n0 ${pageH - 54} ${pageW} 54 re f\n`;
    ops += `0.88 0.05 0.18 rg\n0 ${pageH - 57} ${pageW} 3 re f\n`;
    ops += `0.95 0.12 0.25 rg\nBT /F2 14 Tf ${marginX} ${pageH - 26} Td (DUKI - AMERI WORLD TOUR) Tj ET\n`;
    ops += `0.85 0.85 0.88 rg\nBT /F1 10 Tf ${marginX} ${pageH - 42} Td (${esc(titulo)}) Tj ET\n`;

    const yTop = pageH - 76;
    ops += `0.72 0.11 0.17 rg\n${marginX} ${yTop - rowH} ${usableW} ${rowH} re f\n`;
    ops += `1 1 1 rg\n`;
    columnas.forEach((col, i) => {
      const tx = marginX + i * colW + 6;
      const ty = yTop - rowH + 7;
      const textoCol = esc(col.replace(/_/g, ' ').toUpperCase()).slice(0, 22);
      ops += `BT /F2 8.5 Tf ${tx.toFixed(1)} ${ty.toFixed(1)} Td (${textoCol}) Tj ET\n`;
    });

    const maxFilas = Math.min(filas.length, 18);
    for (let r = 0; r < maxFilas; r++) {
      const rowYBot = yTop - rowH * (r + 2);
      ops += r % 2 === 0 ? `0.96 0.96 0.98 rg\n` : `1 1 1 rg\n`;
      ops += `${marginX} ${rowYBot} ${usableW} ${rowH} re f\n`;
      ops += `0.82 0.83 0.86 RG\n0.5 w\n${marginX} ${rowYBot} m ${marginX + usableW} ${rowYBot} l S\n`;
      ops += `0.10 0.10 0.12 rg\n`;

      columnas.forEach((col, c) => {
        let val = filas[r][col] ?? '';
        if (col === 'recaudacion') val = `S/ ${Number(val || 0).toFixed(2)}`;
        if (col === 'promedio_calificacion') val = `${Number(val || 0).toFixed(1)} / 20`;
        const tx = marginX + c * colW + 6;
        const ty = rowYBot + 7;
        const textoCelda = esc(val).slice(0, 26);
        ops += `BT /F1 8.5 Tf ${tx.toFixed(1)} ${ty.toFixed(1)} Td (${textoCelda}) Tj ET\n`;
      });
    }

    ops += `0.45 0.45 0.50 rg\nBT /F1 8 Tf ${marginX} 24 Td (Generado desde el Sistema de Merch DUKI - Ameri World Tour) Tj ET\n`;

    const streamBytes = enc.encode(ops.trim());
    const objetos = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n`,
      `4 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`,
      '\nendstream\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
    ];

    const partes = [enc.encode('%PDF-1.4\n')];
    const offsets = [0];
    let pos = partes[0].length;

    for (let i = 0; i < 3; i++) {
      offsets.push(pos);
      const b = enc.encode(objetos[i]);
      partes.push(b);
      pos += b.length;
    }

    offsets.push(pos);
    const h4 = enc.encode(objetos[3]);
    const t4 = enc.encode(objetos[4]);
    partes.push(h4, streamBytes, t4);
    pos += h4.length + streamBytes.length + t4.length;

    for (let i = 5; i < objetos.length; i++) {
      offsets.push(pos);
      const b = enc.encode(objetos[i]);
      partes.push(b);
      pos += b.length;
    }

    const xrefPos = pos;
    let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    xref += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    partes.push(enc.encode(xref));

    const totalLen = partes.reduce((acc, arr) => acc + arr.length, 0);
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (const arr of partes) {
      out.set(arr, cursor);
      cursor += arr.length;
    }

    const base = nombreArchivo.replace(/\.pdf$/i, '');
    const archivo = `${base}.pdf`;
    descargarBlob(out, archivo, 'application/pdf');
    mostrarToast(`Descargado: ${archivo}`);
  } catch (err) {
    console.error(err);
    mostrarToast('Error al generar el PDF.', 'error');
  }
}

function esTextoValido(texto) {
  return typeof texto === 'string' && texto.trim().length >= 2;
}

function esDniValido(dni) {
  return /^\d{8}$/.test(String(dni || '').trim());
}

function esCorreoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(correo || '').trim());
}

function esNumeroPositivo(valor, permitirCero = false) {
  const n = Number(valor);
  if (Number.isNaN(n)) return false;
  return permitirCero ? n >= 0 : n > 0;
}

const CLAVE_SESION = 'duki_ameri_sesion';

const PERMISOS_POR_ROL = {
  ADMIN: ['index.html', 'categorias.html', 'productos.html', 'clientes.html', 'pedidos.html', 'dashboard.html'],
  VENTAS: ['index.html', 'clientes.html', 'pedidos.html', 'productos.html'],
  ALMACEN: ['index.html', 'categorias.html', 'productos.html', 'dashboard.html']
};

function guardarSesion(usuario) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

function obtenerSesion() {
  try {
    const raw = sessionStorage.getItem(CLAVE_SESION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  window.location.replace('login.html');
}

function aplicarPermisosMenu(rol) {
  const permitidas = PERMISOS_POR_ROL[rol] || PERMISOS_POR_ROL.VENTAS;
  document.querySelectorAll('.duki-nav-col a').forEach((enlace) => {
    const href = (enlace.getAttribute('href') || '').split('/').pop();
    if (href && !permitidas.includes(href)) {
      enlace.style.display = 'none';
    }
  });
}

function exigirSesion() {
  const rutaActual = window.location.pathname.split('/').pop() || 'index.html';
  const esLogin = rutaActual === 'login.html';
  const sesion = obtenerSesion();

  if (!esLogin && !sesion) {
    window.location.replace('login.html');
    return;
  }

  if (!esLogin && sesion) {
    aplicarPermisosMenu(sesion.rol);

    const permitidas = PERMISOS_POR_ROL[sesion.rol] || PERMISOS_POR_ROL.VENTAS;
    if (!permitidas.includes(rutaActual)) {
      window.location.replace('index.html');
      return;
    }

    const topSaludo = document.getElementById('dukiTopSaludo');
    if (topSaludo) topSaludo.remove();

    const nombre = String(sesion.nombre || sesion.usuario || 'usuario').toLowerCase();
    const rol = String(sesion.rol || 'personal').toLowerCase();
    const etiqueta = `${nombre} - ${rol}`;

    let footer =
      document.querySelector('.sidebar-footer') ||
      document.querySelector('.duki-sidebar-footer') ||
      document.querySelector('[class*="sidebar-footer"]');

    if (!footer) {
      const sidebar =
        document.querySelector('.duki-sidebar') ||
        document.querySelector('.sidebar') ||
        document.querySelector('aside') ||
        document.querySelector('nav');

      if (sidebar) {
        footer = document.createElement('div');
        footer.className = 'sidebar-footer mt-auto pt-3';
        sidebar.appendChild(footer);
      }
    }

    if (footer && !document.getElementById('dukiUserFooter')) {
      footer.innerHTML = `
        <div id="dukiUserFooter" class="duki-user-card">
          <div class="duki-user-icon">
            <i class="bi bi-person-badge-fill"></i>
          </div>
          <div class="duki-user-big">${etiqueta}</div>
        </div>
        <button id="btnCerrarSesion" type="button" class="btn btn-outline-danger btn-sm w-100 duki-btn-logout">
          <i class="bi bi-box-arrow-left"></i> Cerrar sesión
        </button>
      `;
      document.getElementById('btnCerrarSesion').addEventListener('click', cerrarSesion);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', exigirSesion);
} else {
  exigirSesion();
}