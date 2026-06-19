# ➕ NOVO: Ver todas resoluções
@app.route('/ver_resolucoes')
def ver_resolucoes():
    if not os.path.exists('dados/resolucoes.json'):
        with open('dados/resolucoes.json', 'w', encoding='utf-8') as f:
            json.dump([], f)
    with open('dados/resolucoes.json', 'r', encoding='utf-8') as f:
        return jsonify(json.load(f))

# ➕ NOVO: Salvar/Editar resolução
@app.route('/salvar_resolucao', methods=['POST'])
def salvar_resolucao():
    dados = request.get_json()
    if not os.path.exists('dados/resolucoes.json'):
        with open('dados/resolucoes.json', 'w', encoding='utf-8') as f:
            json.dump([], f)
    with open('dados/resolucoes.json', 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        if dados.get('id'):
            # Editar
            for item in lista:
                if item['id'] == int(dados['id']):
                    item.update(dados)
                    break
        else:
            # Novo
            novo = dados
            novo['id'] = len(lista) + 1
            lista.append(novo)
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

# ➕ NOVO: Excluir resolução
@app.route('/excluir_resolucao/<int:res_id>', methods=['DELETE'])
def excluir_resolucao(res_id):
    with open('dados/resolucoes.json', 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista = [i for i in lista if i['id'] != res_id]
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})

# ➕ NOVO: Excluir anotação
@app.route('/excluir_anotacao/<nota_id>', methods=['DELETE'])
def excluir_anotacao(nota_id):
    with open('dados/anotacoes.json', 'r+', encoding='utf-8') as f:
        lista = json.load(f)
        lista = [i for i in lista if i['id'] != nota_id]
        f.seek(0)
        f.truncate()
        json.dump(lista, f, ensure_ascii=False, indent=2)
    return jsonify({'sucesso': True})