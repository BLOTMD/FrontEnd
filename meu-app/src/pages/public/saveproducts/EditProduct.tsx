import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Service } from "../../../component/service/Service";
import { listarProdutos, type Produto } from "../../../components/services/ProdutoServices";
import style from "./SaveProducts.module.css";

type CampoProduto = { nome: string; categoria: string; marca: string; valor: string; estoque: string; imagem: string };
type Detalhe = { chave: string; valor: string };

const camposVazios: CampoProduto = { nome: "", categoria: "", marca: "", valor: "", estoque: "", imagem: "" };

export default function EditProduct() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [codigo, setCodigo] = useState("");
  const [campos, setCampos] = useState<CampoProduto>(camposVazios);
  const [detalhes, setDetalhes] = useState<Detalhe[]>([{ chave: "", valor: "" }]);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    listarProdutos()
      .then(setProdutos)
      .catch((error: unknown) => setMensagem(error instanceof Error ? error.message : "Erro ao carregar produtos."))
      .finally(() => setCarregando(false));
  }, []);

  function selecionarProduto(novoCodigo: string) {
    setCodigo(novoCodigo);
    setMensagem("");
    const produto = produtos.find((item) => item.codigo === novoCodigo);
    if (!produto) {
      setCampos(camposVazios);
      setDetalhes([{ chave: "", valor: "" }]);
      return;
    }
    setCampos({
      nome: produto.nome,
      categoria: produto.categoria,
      marca: produto.Marca,
      valor: String(produto.valor),
      estoque: String(produto.estoque),
      imagem: produto.imagem ?? "",
    });
    const listaDetalhes = Object.entries(produto.detalhes ?? {}).map(([chave, valor]) => ({ chave, valor: String(valor) }));
    setDetalhes(listaDetalhes.length ? listaDetalhes : [{ chave: "", valor: "" }]);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const preco = Number(campos.valor.replace(",", "."));
    const estoque = Number(campos.estoque);
    if (!Number.isFinite(preco) || preco <= 0) {
      setMensagem("Informe um preço maior que zero.");
      return;
    }
    if (!Number.isInteger(estoque) || estoque < 0) {
      setMensagem("Informe um estoque inteiro não negativo.");
      return;
    }
    setMensagem("");
    setEnviando(true);
    try {
      await Service.PUT(`produto/produtos/${encodeURIComponent(codigo)}`, {
        nome: campos.nome.trim(),
        categoria: campos.categoria.trim(),
        marca: campos.marca.trim(),
        price: preco,
        estoque,
        imagem: campos.imagem.trim() || null,
        detalhes: Object.fromEntries(detalhes.filter((item) => item.chave.trim()).map((item) => [item.chave.trim(), item.valor.trim()])),
      });
      setMensagem("Produto atualizado com sucesso!");
      setProdutos((lista) => lista.map((produto) => produto.codigo === codigo
        ? { ...produto, nome: campos.nome.trim(), categoria: campos.categoria.trim(), Marca: campos.marca.trim(), valor: preco, estoque, imagem: campos.imagem.trim(), detalhes: Object.fromEntries(detalhes.filter((item) => item.chave.trim()).map((item) => [item.chave.trim(), item.valor.trim()])) }
        : produto));
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Erro ao atualizar produto.");
    } finally {
      setEnviando(false);
    }
  }

  function atualizar(campo: keyof CampoProduto, valor: string) {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
  }

  return (
    <div className={style.body}>
      <form className={style.cadastrar} onSubmit={salvar}>
        <h2>Editar produto da loja</h2>
        {mensagem && <div className={style.aviso} role="status">{mensagem}</div>}
        <label className={style.campo}>Produto
          <select className={style.input} required value={codigo} onChange={(event) => selecionarProduto(event.target.value)} disabled={carregando || produtos.length === 0}>
            <option value="">{carregando ? "Carregando produtos..." : produtos.length ? "Selecione um produto" : "Nenhum produto cadastrado"}</option>
            {produtos.map((produto) => <option key={produto.codigo} value={produto.codigo}>{produto.nome} — {produto.codigo}</option>)}
          </select>
        </label>
        {codigo && <>
          <label className={style.campo}>Código do produto<input className={style.input} value={codigo} readOnly /></label>
          <label className={style.campo}>Nome<input className={style.input} required value={campos.nome} onChange={(event) => atualizar("nome", event.target.value)} /></label>
          <label className={style.campo}>Categoria<input className={style.input} required value={campos.categoria} onChange={(event) => atualizar("categoria", event.target.value)} /></label>
          <label className={style.campo}>Marca<input className={style.input} required value={campos.marca} onChange={(event) => atualizar("marca", event.target.value)} /></label>
          <label className={style.campo}>Preço (R$)<input className={style.input} required type="text" inputMode="decimal" maxLength={10} pattern="[0-9]{1,7}([.,][0-9]{1,2})?" value={campos.valor} onChange={(event) => atualizar("valor", event.target.value.slice(0, 10))} /></label>
          <label className={style.campo}>Estoque<input className={style.input} required type="text" inputMode="numeric" maxLength={10} pattern="[0-9]{1,10}" value={campos.estoque} onChange={(event) => atualizar("estoque", event.target.value.slice(0, 10))} /></label>
          <label className={style.campo}>Imagem (URL)<input className={style.input} type="url" placeholder="https://..." value={campos.imagem} onChange={(event) => atualizar("imagem", event.target.value)} /></label>
          <fieldset className={style.detalhes}>
            <legend>Detalhes do produto</legend>
            {detalhes.map((item, index) => <div className={style.linhaDetalhe} key={index}>
              <input className={style.input} aria-label="Nome do detalhe" placeholder="Ex.: memória" value={item.chave} onChange={(event) => setDetalhes((lista) => lista.map((detalhe, i) => i === index ? { ...detalhe, chave: event.target.value } : detalhe))} />
              <input className={style.input} aria-label="Valor do detalhe" placeholder="Ex.: 8 GB" value={item.valor} onChange={(event) => setDetalhes((lista) => lista.map((detalhe, i) => i === index ? { ...detalhe, valor: event.target.value } : detalhe))} />
              {detalhes.length > 1 && <button type="button" className={style.removerDetalhe} onClick={() => setDetalhes((lista) => lista.filter((_, i) => i !== index))}>Remover</button>}
            </div>)}
            <button type="button" className={style.adicionarDetalhe} onClick={() => setDetalhes((lista) => [...lista, { chave: "", valor: "" }])}>Adicionar detalhe</button>
          </fieldset>
          <button className={style.botao} type="submit" disabled={enviando}>{enviando ? "Salvando..." : "Salvar alterações"}</button>
        </>}
        <Link className={style.link} to="/saveProdutos">Voltar ao cadastro</Link>
      </form>
    </div>
  );
}
