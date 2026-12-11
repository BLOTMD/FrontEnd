# Nome Equipe: EasyPc

# Membros: João e Gabriel
 
## Objetivo: O projeto deve proporcionar ao usuario uma variedade de funcionalidades na hora de montar um computador além de facilitar essa montagem.

## Observações: O projeto ainda não todas as funcionalidades selecionadas faltando algumas páginas e aprimorar algumas coisas como variedade e conectividade de todo o site em si.

## Nome do banco de dados: easypc

### script para criar banco de dados

-- public.tb_categoria definição

-- Drop table

-- DROP TABLE public.tb_categoria;

CREATE TABLE public.tb_categoria (
	id_categoria int4 DEFAULT nextval('seq_categoria'::regclass) NOT NULL,
	tx_nome varchar(100) NULL,
	CONSTRAINT tb_categoria_pkey PRIMARY KEY (id_categoria)
);


-- public.tb_imagem definição

-- Drop table

-- DROP TABLE public.tb_imagem;

CREATE TABLE public.tb_imagem (
	id_imagem int4 DEFAULT nextval('seq_imagem'::regclass) NOT NULL,
	tx_caminho varchar(255) NULL,
	tx_nome varchar(999999) NULL,
	id int4 GENERATED ALWAYS AS IDENTITY( INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START 1 CACHE 1 NO CYCLE) NOT NULL,
	CONSTRAINT tb_imagem_id_key UNIQUE (id),
	CONSTRAINT tb_imagem_pkey PRIMARY KEY (id_imagem)
);


-- public.tb_pagamentos definição

-- Drop table

-- DROP TABLE public.tb_pagamentos;

CREATE TABLE public.tb_pagamentos (
	id_pagamento int4 GENERATED ALWAYS AS IDENTITY( INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START 1 CACHE 1 NO CYCLE) NOT NULL,
	tx_query varchar(800) NULL,
	tx_forma varchar(255) NULL,
	valor_antes numeric(18, 2) NULL,
	valor_depois numeric(18, 2) NULL,
	data_modificacao timestamp NULL,
	id int4 GENERATED ALWAYS AS IDENTITY( INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START 1 CACHE 1 NO CYCLE) NOT NULL,
	CONSTRAINT tb_pagamentos_id_key UNIQUE (id),
	CONSTRAINT tb_pagamentos_pkey PRIMARY KEY (id_pagamento)
);

-- Table Triggers

create trigger trg_pagamentos_antes before
insert
    or
update
    on
    public.tb_pagamentos for each row execute function pagamentos_antes();


-- public.tb_tipousuario definição

-- Drop table

-- DROP TABLE public.tb_tipousuario;

CREATE TABLE public.tb_tipousuario (
	id_tipousuario int4 DEFAULT nextval('seq_tipousuario'::regclass) NOT NULL,
	tx_tipo varchar(100) NULL,
	CONSTRAINT tb_tipousuario_pkey PRIMARY KEY (id_tipousuario)
);


-- public.tb_produto_catalogo definição

-- Drop table

-- DROP TABLE public.tb_produto_catalogo;

CREATE TABLE public.tb_produto_catalogo (
	id_produto varchar(100) NOT NULL,
	tx_nome varchar(200) NOT NULL,
	tx_marca varchar(120) NOT NULL,
	nr_preco numeric(12, 2) NOT NULL,
	nr_estoque int4 DEFAULT 0 NOT NULL,
	tx_imagem text NULL,
	tx_detalhes jsonb DEFAULT '{}'::jsonb NOT NULL,
	cd_categoria int4 NULL,
	CONSTRAINT tb_produto_catalogo_nr_estoque_check CHECK ((nr_estoque >= 0)),
	CONSTRAINT tb_produto_catalogo_nr_preco_check CHECK ((nr_preco > (0)::numeric)),
	CONSTRAINT tb_produto_catalogo_pkey PRIMARY KEY (id_produto),
	CONSTRAINT fk_produto_catalogo_categoria FOREIGN KEY (cd_categoria) REFERENCES public.tb_categoria(id_categoria)
);


-- public.tb_usuario definição

-- Drop table

-- DROP TABLE public.tb_usuario;

CREATE TABLE public.tb_usuario (
	id_usuario int4 DEFAULT nextval('seq_usuario'::regclass) NOT NULL,
	tx_nome varchar(150) NULL,
	tx_email varchar(150) NULL,
	tx_senha varchar(255) NULL,
	tx_telefone varchar(20) NULL,
	dt_datanascimento date NULL,
	cd_tipousuario int4 NULL,
	cd_status int4 NULL,
	CONSTRAINT tb_usuario_pkey PRIMARY KEY (id_usuario),
	CONSTRAINT fk_usuario_tipousuario FOREIGN KEY (cd_tipousuario) REFERENCES public.tb_tipousuario(id_tipousuario)
);
CREATE INDEX idx_usuario_nascimento ON public.tb_usuario USING btree (dt_datanascimento);
CREATE INDEX idx_usuario_nome ON public.tb_usuario USING btree (tx_nome);
CREATE INDEX idx_usuario_tipo_status ON public.tb_usuario USING btree (cd_tipousuario, cd_status);


-- public.tb_compra definição

-- Drop table

-- DROP TABLE public.tb_compra;

CREATE TABLE public.tb_compra (
	id_compra int4 DEFAULT nextval('seq_compra'::regclass) NOT NULL,
	cd_usuario int4 NULL,
	cd_produto varchar NULL,
	dt_datacompra timestamp NULL,
	nr_valor numeric(10, 2) NULL,
	CONSTRAINT tb_compra_pkey PRIMARY KEY (id_compra),
	CONSTRAINT fk_compra_produto_catalogo FOREIGN KEY (cd_produto) REFERENCES public.tb_produto_catalogo(id_produto),
	CONSTRAINT fk_compra_usuario FOREIGN KEY (cd_usuario) REFERENCES public.tb_usuario(id_usuario)
);

-- Table Triggers

create trigger tg_atualizar_estoque before
insert
    on
    public.tb_compra for each row execute function fn_atualizar_estoque();


