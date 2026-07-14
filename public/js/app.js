const API = '/api/documentos';

let documentos = [];
let fotoBlob = null;
let filtroStatus = 'todos';

async function api(path, opts = {}) {
  const res = await fetch(API + path, opts);
  if (!res.ok && res.status !== 204) {
    let msg = 'Erro na requisição.';
    try { msg = (await res.json()).erro || msg; } catch (_) {}
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

function mesChave(iso) {
  const d = new Date(iso);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function mesLabel(chave) {
  const [y, m] = chave.split('-');
  const nomes = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  return nomes[parseInt(m, 10) - 1] + ' de ' + y;
}

async function popularFiltroMes() {
  const sel = document.getElementById('filtroMes');
  const atual = sel.value;
  let chaves = [];
  try {
    chaves = await api('/meses');
  } catch (e) {
    console.error(e);
  }
  const chaveAtualMes = mesChave(new Date().toISOString());
  if (chaves.length === 0) chaves = [chaveAtualMes];

  sel.innerHTML = '<option value="todos">Todos os meses</option>' +
    chaves.map(c => `<option value="${c}">${mesLabel(c)}</option>`).join('');

  if (atual && [...sel.options].some(o => o.value === atual)) {
    sel.value = atual;
  } else if ([...sel.options].some(o => o.value === chaveAtualMes)) {
    sel.value = chaveAtualMes;
  } else {
    sel.value = 'todos';
  }
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

async function carregarEstatisticas(mes) {
  const qs = mes && mes !== 'todos' ? `?mes=${encodeURIComponent(mes)}` : '';
  const todos = await api(qs);
  const completos = todos.filter(d => d.sistema && d.caixa).length;
  document.getElementById('statTotal').textContent = todos.length;
  document.getElementById('statCompletos').textContent = completos;
  document.getElementById('statPendentes').textContent = todos.length - completos;
}

async function render() {
  await popularFiltroMes();
  const mes = document.getElementById('filtroMes').value;

  await carregarEstatisticas(mes);

  const params = new URLSearchParams();
  if (mes !== 'todos') params.set('mes', mes);
  if (filtroStatus !== 'todos') params.set('status', filtroStatus);

  try {
    documentos = await api('?' + params.toString());
  } catch (e) {
    alert('Não foi possível carregar os documentos: ' + e.message);
    documentos = [];
  }

  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');

  if (documentos.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = documentos.map(d => {
    const completo = d.sistema && d.caixa;
    const dataFmt = new Date(d.criadoEm).toLocaleDateString('pt-BR');
    return `
    <div class="card ${completo ? 'completo' : 'pendente'}" data-id="${d.id}">
      ${!completo ? '<div class="warn-pill">Pendente</div>' : ''}
      <button class="del-btn" data-action="del" data-id="${d.id}" aria-label="Excluir">&times;</button>
      <div class="foto-wrap" data-action="ver" data-id="${d.id}">
        <img src="${d.foto}" alt="${escapeHtml(d.tipo)}">
      </div>
      <div class="corpo">
        <p class="tipo">${escapeHtml(d.tipo)}</p>
        <p class="data">${dataFmt}</p>
        ${d.obs ? `<p class="obs">${escapeHtml(d.obs)}</p>` : ''}
        <div class="selo-row">
          <div class="selo ${d.sistema ? 'on' : 'off'}" data-action="toggle" data-field="sistema" data-id="${d.id}">${d.sistema ? 'No sistema' : 'Marcar\nno sistema'}</div>
          <div class="selo ${d.caixa ? 'on' : 'off'}" data-action="toggle" data-field="caixa" data-id="${d.id}">${d.caixa ? 'Na caixa' : 'Marcar\nna caixa'}</div>
        </div>
      </div>
    </div>`;
  }).join('');
}

document.getElementById('grid').addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;

  if (action === 'toggle') {
    const doc = documentos.find(d => String(d.id) === id);
    const campo = el.dataset.field;
    try {
      await api(`/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campo, valor: !doc[campo] })
      });
      await render();
    } catch (err) {
      alert('Não foi possível atualizar: ' + err.message);
    }
  } else if (action === 'del') {
    if (!confirm('Excluir este documento do controle?')) return;
    try {
      await api(`/${id}`, { method: 'DELETE' });
      await render();
    } catch (err) {
      alert('Não foi possível excluir: ' + err.message);
    }
  } else if (action === 'ver') {
    const doc = documentos.find(d => String(d.id) === id);
    document.getElementById('lightboxImg').src = doc.foto;
    document.getElementById('lightbox').classList.add('show');
  }
});

document.getElementById('lightbox').addEventListener('click', () => {
  document.getElementById('lightbox').classList.remove('show');
});

document.getElementById('tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  filtroStatus = btn.dataset.f;
  render();
});

document.getElementById('filtroMes').addEventListener('change', render);

const overlay = document.getElementById('overlay');

function abrirModal() {
  fotoBlob = null;
  document.getElementById('fotoPreview').style.display = 'none';
  document.getElementById('fotoPlaceholder').style.display = 'block';
  document.getElementById('tipoSelect').value = '';
  document.getElementById('tipoOutroField').style.display = 'none';
  document.getElementById('tipoOutro').value = '';
  document.getElementById('obsInput').value = '';
  atualizarBotaoSalvar();
  overlay.classList.add('show');
}

function fecharModal() {
  overlay.classList.remove('show');
}

document.getElementById('btnAdd').addEventListener('click', abrirModal);
document.getElementById('btnCancel').addEventListener('click', fecharModal);
overlay.addEventListener('click', (e) => { if (e.target === overlay) fecharModal(); });

document.getElementById('fotoArea').addEventListener('click', () => {
  document.getElementById('fotoInput').click();
});

document.getElementById('fotoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 900;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        fotoBlob = blob;
        document.getElementById('fotoPreview').src = URL.createObjectURL(blob);
        document.getElementById('fotoPreview').style.display = 'block';
        document.getElementById('fotoPlaceholder').style.display = 'none';
        atualizarBotaoSalvar();
      }, 'image/jpeg', 0.7);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById('tipoSelect').addEventListener('change', (e) => {
  document.getElementById('tipoOutroField').style.display = e.target.value === 'Outro' ? 'block' : 'none';
  atualizarBotaoSalvar();
});
document.getElementById('tipoOutro').addEventListener('input', atualizarBotaoSalvar);

function tipoFinal() {
  const sel = document.getElementById('tipoSelect').value;
  return sel === 'Outro' ? document.getElementById('tipoOutro').value.trim() : sel;
}

function atualizarBotaoSalvar() {
  document.getElementById('btnSave').disabled = !(fotoBlob && tipoFinal());
}

document.getElementById('btnSave').addEventListener('click', async () => {
  const tipo = tipoFinal();
  if (!fotoBlob || !tipo) return;

  const btn = document.getElementById('btnSave');
  btn.disabled = true;
  btn.textContent = 'Salvando...';

  const form = new FormData();
  form.append('foto', fotoBlob, 'documento.jpg');
  form.append('tipo', tipo);
  form.append('obs', document.getElementById('obsInput').value.trim());

  try {
    await api('', { method: 'POST', body: form });
    fecharModal();
    await render();
  } catch (err) {
    alert('Não foi possível salvar: ' + err.message);
  } finally {
    btn.textContent = 'Salvar';
    atualizarBotaoSalvar();
  }
});

render();