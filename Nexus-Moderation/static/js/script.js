// ================= GERAL =================
document.querySelectorAll('.menu button').forEach(aba => {
    aba.addEventListener('click', () => {
        document.querySelectorAll('.menu button').forEach(b => b.classList.remove('aba-ativa'));
        aba.classList.add('aba-ativa');
        document.querySelectorAll('.conteudo').forEach(c => c.classList.remove('ativo'));
        document.getElementById(aba.dataset.alvo).classList.add('ativo');
    });
});

// ================= ANOTAÇÕES =================
document.getElementById('salvar-nota').addEventListener('click', async () => {
    const texto = document.getElementById('texto-anotacao').value;
    const autor = document.getElementById('autor').value || 'Equipe';
    const categoria = document.getElementById('categoria-nota').value;

    if (!texto.trim()) { alert('Digite algo antes de salvar!'); return; }

    try {
        const res = await fetch('/salvar_anotacao', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({texto, autor, categoria})
        });
        const dados = await res.json();
        if (dados.sucesso) {
            alert('✅ Salvo na nuvem!');
            document.getElementById('texto-anotacao').value = '';
            verTodasAnotacoes();
        }
    } catch (e) { alert('❌ Erro ao salvar'); }
});

document.getElementById('ver-notas').addEventListener('click', verTodasAnotacoes);
document.getElementById('buscar-notas').addEventListener('click', () => => {
    const termo = document.getElementById('texto-busca').value.toLowerCase();
    verTodasAnotacoes(termo);
});

async function verTodasAnotacoes(filtro = '') {
    const res = await fetch('/ver_anotacoes');
    const lista = await res.json();
    const container = document.getElementById('lista-anotacoes');
    container.innerHTML = '';

    let filtradas = lista;
    if (filtro) {
        filtradas = lista.filter(item => 
            item.texto.toLowerCase().includes(filtro) ||
            item.autor.toLowerCase().includes(filtro) ||
            (item.categoria && item.categoria.toLowerCase().includes(filtro))
        );
    }

    if (filtradas.length === 0) {
        container.innerHTML = '<p>Nenhuma anotação encontrada.</p>';
        return;
    }

    filtradas.forEach(item => {
        const div = document.createElement('div');
        div.className = `item-nota ${item.enviado ? 'enviado' : ''}`;
        div.innerHTML = `
            <div>
                <span class="categoria-tag">${item.categoria || 'Geral'}</span>
                <strong>${item.autor}</strong> <small>(${item.data})</small>
                <p>${item.texto}</p>
            </div>
            <div>
                ${!item.enviado ? `<button onclick="marcarEnviado('${item.id}')">✓ Enviado</button>` : '<span>✅</span>'}
                <button onclick="excluirNota('${item.id}')">🗑️</button>
            </div>
        `;
        container.appendChild(div);
    });
}

async function marcarEnviado(id) {
    await fetch(`/marcar_enviado/${id}`, {method: 'POST'});
    verTodasAnotacoes();
}
async function excluirNota(id) {
    if (!confirm('Excluir essa anotação?')) return;
    await fetch(`/excluir_anotacao/${id}`, {method: 'DELETE'});
    verTodasAnotacoes();
}

// ================= RESOLUÇÕES (AGORA 100% INTERATIVO) =================
document.getElementById('nova-resolucao').addEventListener('click', () => {
    document.getElementById('titulo-form-resolucao').textContent = 'Adicionar Nova Resolução';
    document.getElementById('id-resolucao-editar').value = '';
    document.getElementById('resolucao-codigo').value = '';
    document.getElementById('resolucao-problema').value = '';
    document.getElementById('resolucao-solucao').value = '';
    document.getElementById('form-resolucao').classList.remove('oculto');
});
document.getElementById('cancelar-resolucao').addEventListener('click', () => {
    document.getElementById('form-resolucao').classList.add('oculto');
});
document.getElementById('salvar-resolucao').addEventListener('click', salvarResolucao);
document.getElementById('buscar-resolucao').addEventListener('input', (e) => filtrarResolucoes(e.target.value));

async function carregarResolucoes() {
    const res = await fetch('/ver_resolucoes');
    const lista = await res.json();
    renderizarResolucoes(lista);
}

function renderizarResolucoes(lista) {
    const container = document.getElementById('lista-resolucoes');
    container.innerHTML = '';
    if (lista.length === 0) { container.innerHTML = '<p>Nenhuma resolução cadastrada.</p>'; return; }

    lista.forEach(item => {
        const div = document.createElement('div');
        div.className = 'resolucao-item';
        div.innerHTML = `
            <div class="resolucao-numero">${item.codigo}</div>
            <div class="resolucao-conteudo">
                <h3>${item.problema}</h3>
                <p><strong>Ação:</strong> ${item.solucao}</p>
                <small>Categoria: ${item.categoria}</small>
            </div>
            <div class="resolucao-acoes">
                <button onclick="editarResolucao(${item.id})">✏️</button>
                <button onclick="excluirResolucao(${item.id})">🗑️</button>
            </div>
        `;
        container.appendChild(div);
    });
}

async function salvarResolucao() {
    const dados = {
        id: document.getElementById('id-resolucao-editar').value || null,
        codigo: document.getElementById('resolucao-codigo').value,
        problema: document.getElementById('resolucao-problema').value,
        solucao: document.getElementById('resolucao-solucao').value,
        categoria: document.getElementById('resolucao-categoria').value
    };

    if (!dados.codigo || !dados.problema || !dados.solucao) { alert('Preencha todos os campos!'); return; }

    await fetch('/salvar_resolucao', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(dados)
    });
    document.getElementById('form-resolucao').classList.add('oculto');
    carregarResolucoes();
}

async function editarResolucao(id) {
    const res = await fetch(`/ver_resolucao/${id}`);
    const item = await res.json();
    document.getElementById('titulo-form-resolucao').textContent = 'Editar Resolução';
    document.getElementById('id-resolucao-editar').value = item.id;
    document.getElementById('resolucao-codigo').value = item.codigo;
    document.getElementById('resolucao-problema').value = item.problema;
    document.getElementById('resolucao-solucao').value = item.solucao;
    document.getElementById('resolucao-categoria').value = item.categoria;
    document.getElementById('form-resolucao').classList.remove('oculto');
}

async function excluirResolucao(id) {
    if (!confirm('Excluir essa resolução?')) return;
    await fetch(`/excluir_resolucao/${id}`, {method: 'DELETE'});
    carregarResolucoes();
}

async function filtrarResolucoes(termo) {
    const res = await fetch('/ver_resolucoes');
    const lista = await res.json();
    const filtro = termo.toLowerCase();
    const filtradas = lista.filter(i => 
        i.codigo.toLowerCase().includes(filtro) ||
        i.problema.toLowerCase().includes(filtro) ||
        i.categoria.toLowerCase().includes(filtro)
    );
    renderizarResolucoes(filtradas);
}

// ================= CÁLCULOS =================
document.getElementById('calcular').addEventListener('click', async () => {
    const expr = document.getElementById('expressao').value;
    try {
        const res = eval(expr);
        document.getElementById('resultado-calculo').innerHTML = `<strong>= ${res}</strong>`;
        
        await fetch('/salvar_calculo', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({expressao: expr, resultado: res})
        });
        verHistoricoCalculos();
    } catch (e) {
        document.getElementById('resultado-calculo').innerHTML = '<strong>Erro na conta</strong>';
    }
});

async function verHistoricoCalculos() {
    const res = await fetch('/ver_calculos');
    const lista = await res.json();
    const container = document.getElementById('historico-calculos');
    container.innerHTML = '';

    lista.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item-calculo';
        div.innerHTML = `<small>${item.data}</small> ${item.expressao} = <strong>${item.resultado}</strong>`;
        container.appendChild(div);
    });
}

// ================= GRÁFICOS (MELHORADO) =================
document.getElementById('gerar-grafico').addEventListener('click', () => {
    const valores = document.getElementById('valores-grafico').value.split(',').map(Number);
    const rotulos = document.getElementById('rotulos-grafico').value.split(',');
    const tipo = document.getElementById('tipo-grafico').value;
    const area = document.getElementById('area-grafico');
    
    let maxVal = Math.max(...valores);
    let escala = (tipo === 'barraH') ? 500 / maxVal : 280 / maxVal;

    let svg = `<svg width="100%" height="320" viewBox="0 0 850 320">`;
    svg += `<defs><style>.barra{fill:#000;transition:opacity 0.2s;}.barra:hover{opacity:0.8;}.texto{font-family:Segoe UI,sans-serif;font-size:13px;font-weight:500;}</style></defs>`;

    if (tipo === 'barra') {
        const larguraBarra = 750 / valores.length - 15;
        valores.forEach((val, i) => {
            const altura = val * escala;
            const x = 60 + i * (larguraBarra + 15);
            const y = 300 - altura;
            svg += `<rect class="barra" x="${x}" y="${y}" width="${larguraBarra}" height="${altura}"/>`;
            svg += `<text class="texto" x="${x + larguraBarra/2}" y="315" text-anchor="middle">${rotulos[i] || i+1}</text>`;
            svg += `<text class="texto" x="${x + larguraBarra/2}" y="${y - 8}" text-anchor="middle">${val}</text>`;
        });
        svg += `<line x1="50" y1="300" x2="820" y2="300" stroke="#000" stroke-width="2"/>`;
        svg += `<line x1="50" y1="20" x2="50" y2="300" stroke="#000" stroke-width="2"/>`;
    }

    if (tipo === 'barraH') {
        const alturaBarra = 280 / valores.length - 10;
        valores.forEach((val, i) => {
            const largura = val * escala;
            const y = 30 + i * (alturaBarra + 10);
            const x = 60;
            svg += `<rect class="barra" x="${x}" y="${y}" width="${largura}" height="${alturaBarra}"/>`;
            svg += `<text class="texto" x="${x - 10}" y="${y + alturaBarra/2 + 5}" text-anchor="end">${rotulos[i] || i+1}</text>`;
            svg += `<text class="texto" x="${x + largura + 8}" y="${y + alturaBarra/2 + 5}">${val}</text>`;
        });
        svg += `<line x1="50" y1="20" x2="820" y2="20" stroke="#000" stroke-width="2"/>`;
        svg += `<line x1="50" y1="20" x2="50" y2="310" stroke="#000" stroke-width="2"/>`;
    }

    svg += `</svg>`;
    area.innerHTML = svg;
});

// ================= INICIAR TUDO =================
verTodasAnotacoes();
carregarResolucoes();
verHistoricoCalculos();