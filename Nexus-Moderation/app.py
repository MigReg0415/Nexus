from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime

# ✅ A variável APP É CRIADA AQUI, ANTES DE TUDO
app = Flask(__name__)

# Caminhos dos arquivos de dados
ARQUIVO_ANOTACOES = 'dados/anotacoes.json'
ARQUIVO_CALCULOS = 'dados/calculos.json'
ARQUIVO_RESOLUCOES = 'dados/resolucoes.json'

# Criar arquivos se não existirem
def iniciar_arquivos():
    os.makedirs('dados', exist_ok=True)
    if not os.path.exists(ARQUIVO_ANOTACOES):
        with open(ARQUIVO_ANOTACOES, 'w', encoding='utf-8') as f:
            json.dump([], f)
    if not os.path.exists(ARQUIVO_CALCULOS):
        with open(ARQUIVO_CALCULOS, 'w', encoding='utf-8') as f:
            json.dump([], f)
    if not os.path.exists(ARQUIVO_RESOLUCOES):
        with open(ARQUIVO_RESOLUCOES, 'w', encoding='utf-8') as f:
            json.dump([], f)

iniciar_arquivos()

# Página inicial
@app.route('/')
def index():
    return render_template('index.html')

# ------------------- ANOTAÇÕES -------------------
@app.route('/salvar_anotacao', methods=['POST'])
def salvar_anotacao():
    dados = request.get_json()
    texto = dados.get('texto', '').strip()
    autor = dados.get('autor', 'Desconhecido')
    categoria = dados.get('categoria', 'Geral')
    
    if not texto:
        return jsonify({'erro': 'Texto vazio'}), 400

    nova_anotacao = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S'),
        'texto': texto,
        'autor': autor,
        'categoria': categoria,
        'data': datetime.now().strftime('%d/%m/%Y %H:%M'),
        'enviado': False
    }

    with open(ARQUIVO_ANOTACOES, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista.append(nova_anotacao)
        f.seek(0)
        json.dump(lista, f, ensure_ascii=False, indent=2)

    return jsonify({'sucesso': True, 'anotacao': nova_anotacao})

@app.route('/ver_anotacoes')
def ver_anotacoes():
    with open(ARQUIVO_ANOTACOES, 'r', encoding='utf-8') as f:
        lista = json.load(f)
    return jsonify(lista)

@app.route('/marcar_enviado/<anotacao_id>', methods=['POST'])
def marcar_enviado(anotacao_id):
    with open(ARQUIVO_ANOTACOES, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        for item in lista:
            if item['id'] == anotacao_id:
                item['enviado'] = True
                break
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

@app.route('/excluir_anotacao/<anotacao_id>', methods=['DELETE'])
def excluir_anotacao(anotacao_id):
    with open(ARQUIVO_ANOTACOES, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista = [i for i in lista if i['id'] != anotacao_id]
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

# ------------------- CÁLCULOS -------------------
@app.route('/salvar_calculo', methods=['POST'])
def salvar_calculo():
    dados = request.get_json()
    expr = dados.get('expressao', '')
    res = dados.get('resultado', '')

    novo = {
        'expressao': expr,
        'resultado': res,
        'data': datetime.now().strftime('%d/%m/%Y %H:%M')
    }

    with open(ARQUIVO_CALCULOS, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista.append(novo)
        f.seek(0)
        json.dump(lista, f, ensure_ascii=False, indent=2)

    return jsonify({'sucesso': True})

@app.route('/ver_calculos')
def ver_calculos():
    with open(ARQUIVO_CALCULOS, 'r', encoding='utf-8') as f:
        lista = json.load(f)
    return jsonify(lista)

# ------------------- RESOLUÇÕES (TODAS AQUI, DENTRO DO ESCOPO) -------------------
@app.route('/ver_resolucoes')
def ver_resolucoes():
    with open(ARQUIVO_RESOLUCOES, 'r', encoding='utf-8') as f:
        return jsonify(json.load(f))

@app.route('/ver_resolucoes/<int:res_id>')
def ver_resolucao(res_id):
    with open(ARQUIVO_RESOLUCOES, 'r', encoding='utf-8') as f:
        lista = json.load(f)
        for item in lista:
            if item['id'] == res_id:
                return jsonify(item)
    return jsonify({}), 404

@app.route('/salvar_resolucao', methods=['POST'])
def salvar_resolucao():
    dados = request.get_json()
    with open(ARQUIVO_RESOLUCOES, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        if dados.get('id'):
            # Editar
            for item in lista:
                if item['id'] == int(dados['id']):
                    item.update(dados)
                    break
        else:
            # Novo
            dados['id'] = len(lista) + 1
            lista.append(dados)
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

@app.route('/excluir_resolucao/<int:res_id>', methods=['DELETE'])
def excluir_resolucao(res_id):
    with open(ARQUIVO_RESOLUCOES, 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista = [i for i in lista if i['id'] != res_id]
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

# ✅ ESSE BLOCO SEMPRE POR ÚLTIMO, NÃO COLOQUE NADA DEPOIS DISSO
if __name__ == '__main__':
    app.run(debug=True)
