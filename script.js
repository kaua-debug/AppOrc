const CHAVE_STORAGE = 'orca_eletrica_itens_v1';

const catalogoRapido = [
  { tipo: 'Material', nome: 'Cabo Flexível 2,5mm (metro)', preco: 3.50 },
  { tipo: 'Material', nome: 'Cabo Flexível 4,0mm (metro)', preco: 5.50 },
  { tipo: 'Material', nome: 'Tomada 10A/20A', preco: 18.00 },
  { tipo: 'Material', nome: 'Interruptor Simples', preco: 16.00 },
  { tipo: 'Material', nome: 'Disjuntor DIN 20A/32A', preco: 22.00 },
  { tipo: 'Material', nome: 'Fita Isolante (rolo)', preco: 12.00 },
  { tipo: 'Mão de Obra', nome: 'Ponto de Tomada/Luz', preco: 60.00 },
  { tipo: 'Mão de Obra', nome: 'Instalação de Chuveiro', preco: 120.00 },
  { tipo: 'Mão de Obra', nome: 'Troca de Disjuntor', preco: 80.00 }
];

document.addEventListener('DOMContentLoaded', () => {
  const listaEl = document.getElementById('lista-itens');
  const totalEl = document.getElementById('total-geral');
  const catalogoEl = document.getElementById('catalogo-rapido');
  const btnAdicionar = document.getElementById('btn-adicionar');
  const btnLimpar = document.getElementById('btn-limpar');
  const btnWhatsapp = document.getElementById('btn-whatsapp');

  if (!listaEl || !totalEl || !catalogoEl || !btnAdicionar) return;

  let itens = carregarItens();

  function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function salvarItens() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
  }

  function carregarItens() {
    try {
      const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);
      return dadosSalvos ? JSON.parse(dadosSalvos) : [];
    } catch (erro) {
      console.error('Erro ao ler dados salvos:', erro);
      return [];
    }
  }

  function removerItem(index) {
    itens.splice(index, 1);
    renderizar();
  }

  function renderizar() {
    listaEl.innerHTML = '';
    let total = 0;

    if (itens.length === 0) {
      listaEl.innerHTML = '<p style="color:#776b55; font-size:0.9rem;">Nenhum item adicionado ainda.</p>';
    }

    itens.forEach((item, index) => {
      const subtotal = item.qtd * item.preco;
      total += subtotal;

      const div = document.createElement('div');
      div.className = 'item-linha';

      const info = document.createElement('div');
      info.className = 'item-info';
      info.innerHTML = `
        <strong>${item.nome}</strong>
        <small>${item.tipo} • ${item.qtd}x ${formatarMoeda(item.preco)}</small>
      `;

      const direita = document.createElement('div');
      direita.className = 'item-direita';

      const valorStrong = document.createElement('strong');
      valorStrong.textContent = formatarMoeda(subtotal);

      const btnRemover = document.createElement('button');
      btnRemover.type = 'button';
      btnRemover.className = 'btn-remover';
      btnRemover.textContent = 'X';
      btnRemover.addEventListener('click', () => removerItem(index));

      direita.appendChild(valorStrong);
      direita.appendChild(btnRemover);

      div.appendChild(info);
      div.appendChild(direita);
      listaEl.appendChild(div);
    });

    totalEl.textContent = formatarMoeda(total);
    salvarItens();
  }

  btnAdicionar.addEventListener('click', () => {
    const tipo = document.getElementById('tipo').value;
    const nome = document.getElementById('nome').value.trim();
    const qtd = Number(document.getElementById('qtd').value);
    const preco = Number(document.getElementById('preco').value);

    if (!nome || qtd <= 0 || isNaN(preco) || preco < 0) {
      alert('Preencha o nome, quantidade e preço corretamente.');
      return;
    }

    itens.push({ tipo, nome, qtd, preco });

    document.getElementById('nome').value = '';
    document.getElementById('qtd').value = 1;
    document.getElementById('preco').value = '';
    document.getElementById('nome').focus();

    renderizar();
  });

  if (btnLimpar) {
    btnLimpar.addEventListener('click', () => {
      if (itens.length === 0) return;
      if (!confirm('Deseja realmente limpar todos os itens do orçamento?')) return;
      itens = [];
      renderizar();
    });
  }

  if (btnWhatsapp) {
    btnWhatsapp.addEventListener('click', () => {
      if (itens.length === 0) {
        alert('Adicione pelo menos um item antes de copiar.');
        return;
      }

      const cliente = document.getElementById('cliente').value.trim() || 'Não informado';
      const obra = document.getElementById('obra').value.trim() || 'Não informada';

      let texto = `*ORÇAMENTO DE ELÉTRICA*\n`;
      texto += `Cliente: ${cliente}\n`;
      texto += `Obra: ${obra}\n`;
      texto += `------------------------\n`;

      let total = 0;
      itens.forEach((item) => {
        const sub = item.qtd * item.preco;
        total += sub;
        texto += `• ${item.nome} (${item.tipo})\n  ${item.qtd}x ${formatarMoeda(item.preco)} = ${formatarMoeda(sub)}\n`;
      });

      texto += `------------------------\n`;
      texto += `*TOTAL: ${formatarMoeda(total)}*`;

      navigator.clipboard.writeText(texto).then(() => {
        alert('Orçamento copiado! Só colar no WhatsApp.');
      });
    });
  }

  catalogoRapido.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-atalho';
    btn.textContent = `+ ${item.nome} (${formatarMoeda(item.preco)})`;
    btn.addEventListener('click', () => {
      itens.push({ tipo: item.tipo, nome: item.nome, qtd: 1, preco: item.preco });
      renderizar();
    });
    catalogoEl.appendChild(btn);
  });

  renderizar();
});
