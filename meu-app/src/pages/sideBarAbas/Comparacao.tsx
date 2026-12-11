import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listarProdutos, type Produto } from "../../components/services/ProdutoServices";
import styles from "./Comparacao.module.css";

const MAX_PRODUTOS = 3;
const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Comparacao() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    listarProdutos()
      .then((lista) => {
        if (ativo) setProdutos(lista);
      })
      .catch(() => {
        if (ativo) setErro(true);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => { ativo = false; };
  }, []);

  const escolhidos = selecionados
    .map((codigo) => produtos.find((produto) => produto.codigo === codigo))
    .filter((produto): produto is Produto => Boolean(produto));

  const resultados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return produtos.filter((produto) => {
      if (selecionados.includes(produto.codigo)) return false;
      return !termo || [produto.nome, produto.Marca, produto.categoria]
        .some((campo) => campo.toLocaleLowerCase("pt-BR").includes(termo));
    });
  }, [busca, produtos, selecionados]);

  const especificacoes = [...new Set(escolhidos.flatMap((produto) => Object.keys(produto.detalhes)))];
  const menorPreco = escolhidos.length > 1
    ? Math.min(...escolhidos.map((produto) => produto.valor))
    : null;

  function adicionar(codigo: string) {
    setSelecionados((atuais) => atuais.length < MAX_PRODUTOS && !atuais.includes(codigo)
      ? [...atuais, codigo]
      : atuais);
  }

  function remover(codigo: string) {
    setSelecionados((atuais) => atuais.filter((item) => item !== codigo));
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>ESCOLHA COM CONFIANÇA</span>
          <h1>Compare produtos</h1>
          <p>Coloque lado a lado preços e especificações para encontrar a melhor opção.</p>
        </div>
        <Link className={styles.storeLink} to="/loja">Ver loja <span aria-hidden="true">↗</span></Link>
      </header>

      <div className={styles.selector}>
        <div className={styles.selectorHeading}>
          <div><h2>Seus produtos</h2><p>Selecione até {MAX_PRODUTOS} itens para comparar.</p></div>
          <span className={styles.count}>{escolhidos.length}/{MAX_PRODUTOS}</span>
        </div>

        {escolhidos.length > 0 && (
          <div className={styles.selectedList}>
            {escolhidos.map((produto) => (
              <div className={styles.selectedItem} key={produto.codigo}>
                <span className={styles.selectedDot} />
                <span className={styles.selectedName}>{produto.nome}</span>
                <button type="button" onClick={() => remover(produto.codigo)} aria-label={`Remover ${produto.nome}`} className={styles.removeButton}>×</button>
              </div>
            ))}
          </div>
        )}

        {escolhidos.length < MAX_PRODUTOS && (
          <>
            <label className={styles.searchLabel} htmlFor="buscar-produto">Adicionar produto</label>
            <input id="buscar-produto" className={styles.search} value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Busque por nome, marca ou categoria" />
            {carregando ? <p className={styles.message}>Carregando produtos...</p>
              : erro ? <p className={styles.message}>Não foi possível carregar o catálogo. Tente novamente mais tarde.</p>
              : resultados.length === 0 ? <p className={styles.message}>{produtos.length ? "Nenhum produto encontrado para essa busca." : "Ainda não há produtos no catálogo."}</p>
              : <div className={styles.results}>
                {resultados.slice(0, 6).map((produto) => (
                  <button className={styles.result} type="button" key={produto.codigo} onClick={() => adicionar(produto.codigo)}>
                    <span className={styles.resultInfo}><strong>{produto.nome}</strong><small>{produto.Marca} · {produto.categoria}</small></span>
                    <span className={styles.resultPrice}>{moeda(produto.valor)}</span>
                    <span className={styles.addIcon} aria-hidden="true">+</span>
                  </button>
                ))}
              </div>}
          </>
        )}
      </div>

      {escolhidos.length === 0 ? (
        <div className={styles.emptyState}><span className={styles.emptyIcon} aria-hidden="true">⇄</span><h2>Sua comparação começa aqui</h2><p>Adicione pelo menos dois produtos para analisar as diferenças lado a lado.</p></div>
      ) : (
        <section className={styles.comparison} aria-label="Tabela de comparação">
          <div className={styles.comparisonHeading}><div><h2>Comparação</h2><p>{escolhidos.length < 2 ? "Adicione mais um produto para comparar lado a lado." : "Confira os principais dados de cada produto."}</p></div></div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th scope="col">Produto</th>{escolhidos.map((produto) => <th scope="col" key={produto.codigo}><div className={styles.productHead}><span className={styles.productName}>{produto.nome}</span><button type="button" onClick={() => remover(produto.codigo)} className={styles.removeLink}>Remover</button></div></th>)}</tr></thead>
              <tbody>
                <tr className={styles.priceRow}><th scope="row">Preço</th>{escolhidos.map((produto) => <td key={produto.codigo}><strong className={produto.valor === menorPreco ? styles.bestPrice : undefined}>{moeda(produto.valor)}</strong>{produto.valor === menorPreco && <span className={styles.bestTag}>MENOR PREÇO</span>}</td>)}</tr>
                <tr><th scope="row">Marca</th>{escolhidos.map((produto) => <td key={produto.codigo}>{produto.Marca || "—"}</td>)}</tr>
                <tr><th scope="row">Categoria</th>{escolhidos.map((produto) => <td key={produto.codigo}>{produto.categoria || "—"}</td>)}</tr>
                {especificacoes.map((chave) => <tr key={chave}><th scope="row">{chave}</th>{escolhidos.map((produto) => <td key={produto.codigo}>{produto.detalhes[chave] ?? "—"}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}

export default Comparacao;
