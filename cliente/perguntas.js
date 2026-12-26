window.Perguntas = (adicionais, sabidas = []) => {
const SN = ["Sim", "Não"], contratou = adicionais && ["site", "agenda", "clientes", "fim", ...adicionais];
const VER = [["Tudo"], ["Agenda, lista de espera, lembretes e folgas"], ["Pacientes, com anotações e exames"], ["Conversas do atendente automático", "atendezap"], ["Receitas e atestados", "documentos"], ["Financeiro", "financas"], ["Relatórios", "relatorios"]].filter(([, k]) => !k || !contratou || contratou.includes(k)).map(x => x[0]);
const PARTES = [
  ["Site", "O que os pacientes vão ver na internet.", [
    ["site.marca", "A clínica já tem logo e cores próprias?", "Se tiver, envie os arquivos aqui embaixo e conte de quais cores você gosta.", ["Tenho logo e cores", "Só tenho a logo", "Ainda não tenho"]],
    ["site.registro", "Quem é o responsável técnico da clínica?", "O conselho pede que esse nome apareça no site."],
    ["site.servicos", "Quais tratamentos você mais quer vender?", "Explique cada um em poucas palavras. Eles vão aparecer primeiro no site."],
    ["site.fotos", "Você tem fotos da clínica e da equipe para usar no site?", "Envie aqui embaixo. Foto de paciente, só com autorização por escrito.", SN],
    ["site.endereco", "Qual é o endereço completo da clínica?", "Conte também se tem estacionamento ou algum ponto de referência."],
    ["site.dominio", "Se a clínica já tem um site, quem cuida do endereço dele?", "É quem paga ou renova o endereço, como www.suaclinica.com.br.", ["O dono ou a dona da clínica", "Outra pessoa da clínica", "Uma empresa", "Não sei", "Não temos site"]],
    ["site.google", "A clínica já aparece no Google Maps?", "Se aparecer, conte quem consegue mudar as informações de lá.", ["Sim", "Não", "Não sei"]]]],
  ["Agenda e equipe", "Como a clínica atende no dia a dia.", [
    ["agenda.equipe", "Quem atende na clínica? Escreva o nome, a especialidade e o número do registro de cada um.", "Por exemplo: Dra. Ana Souza, ortodontia, CRO-SP 00000."],
    ["agenda.particular", "Algum profissional quer um painel só dele, com a própria agenda e os próprios pacientes?", "Se sim, escreva quem. Quem trabalha sozinho não precisa.", SN],
    ["agenda.acessos", "Além de você, outra pessoa vai usar o painel?", "", SN, VER],
    ["agenda.horarios", "Em que dias a clínica atende?", "Escreva o horário de cada profissional e o do almoço.", ["+Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]],
    ["agenda.atendimentos", "Quais atendimentos vocês fazem, quanto tempo dura e quanto custa cada um?", "Por exemplo: Avaliação, 30 minutos, R$ 150."],
    ["agenda.salas", "Dois profissionais usam a mesma sala ou cadeira em horários diferentes?", "", SN],
    ["agenda.folgas", "Já tem folgas, férias ou feriados combinados?", "Se sim, escreva as datas e de quem é cada folga.", SN],
    ["agenda.online", "O que o paciente pode marcar sozinho pelo site?", "Se for outro atendimento, escreva qual.", ["+Avaliação", "Consulta", "Procedimento", "Qualquer atendimento", "Nada por enquanto"]],
    ["agenda.prazos-marcar", "Até quando o paciente pode marcar pelo site?", "", ["Até 1 hora antes", "Até 2 horas antes", "Até o dia anterior", "Até 2 dias antes"]],
    ["agenda.prazos", "Até quando o paciente pode trocar ou cancelar a consulta?", "", ["Até 2 horas antes", "Até 12 horas antes", "Até 24 horas antes", "Até 48 horas antes", "A qualquer momento"]]]],
  ["Lembretes no WhatsApp", "Um dia antes da consulta, o paciente recebe uma mensagem automática para confirmar.", [
    ["agenda.lembrete", "A que horas a mensagem deve sair?", "Se quiser, escreva também o que ela deve dizer.", ["8h", "9h", "10h", "12h", "18h"]],
    ["agenda.numero", "Os lembretes vão sair do mesmo WhatsApp que você informou ao assinar?", "Se não, escreva o outro número. Conte também se ele já é usado em outro sistema.", SN]]],
  ["Pacientes", "O que você guarda sobre cada paciente. Não escreva dados de pacientes aqui.", [
    ["clientes.campos", "O que mais você pergunta na primeira consulta?", "O painel já tem nome, telefone, nascimento, alergias, remédios em uso e anotações. Se tiver uma ficha em branco, envie aqui embaixo, sem dados de pacientes.", ["+CPF", "Endereço", "Convênio", "Doenças e cirurgias", "Gravidez", "Motivo da consulta", "Contato de emergência", "Como conheceu a clínica"]],
    ["clientes.exames", "O que você costuma guardar de cada paciente?", "", ["+Fotos", "Radiografias", "Exames em PDF", "Tomografias", "Nada disso"]]]],
  ["Financeiro", "Para o painel mostrar o que entra, o que sai e o que sobra.", [
    ["financas.formas", "Como os pacientes podem pagar?", "Se parcelar, conte em até quantas vezes e quanto a maquininha cobra.", ["+Pix", "Dinheiro", "Débito", "Crédito à vista", "Crédito parcelado", "Boleto"]],
    ["financas.convenios", "A clínica atende convênio?", "Se sim, escreva quais e em quantos dias eles costumam pagar.", SN],
    ["financas.fixos", "Quais gastos a clínica tem todo mês?", "Escreva o valor e o dia em que cada um vence. Por exemplo: aluguel, R$ 2.000, dia 5.", ["+Aluguel", "Luz", "Água", "Internet e telefone", "Salários", "Contador", "Sistemas"]],
    ["financas.categorias", "Como você quer separar os gastos no painel?", "", ["+Contas fixas", "Salários", "Materiais", "Laboratório", "Impostos", "Divulgação", "Pode escolher por mim"]],
    ["financas.recibo", "O recibo do paciente sai no mesmo CPF ou CNPJ que você usou para assinar?", "Se não, escreva o nome e o número que devem aparecer.", SN],
    ["financas.nota", "Você recebe como pessoa física ou como empresa?", "Se emite nota fiscal, conte por qual site e em qual cidade. Se quiser, deixe o contato do contador.", ["Pessoa física", "Empresa", "Os dois"]]]],
  ["Comissão dos profissionais", "Para o painel calcular quanto cada um tem para receber.", [
    ["comissoes.paga", "A clínica paga comissão para algum profissional?", "", SN],
    ["comissoes.regra", "Como a comissão é calculada?", "Escreva quanto cada profissional recebe.", ["Porcentagem", "Valor fixo", "Muda conforme o atendimento"]],
    ["comissoes.base", "Você desconta alguma coisa antes de calcular a comissão?", "", ["+Taxa do cartão", "Laboratório", "Materiais", "Não desconto nada"]],
    ["comissoes.quando", "A comissão conta quando o paciente é atendido ou quando ele paga?", "", ["Quando é atendido", "Quando paga"]],
    ["comissoes.pagamento", "De quanto em quanto tempo você paga a comissão?", "Escreva também o dia.", ["Toda semana", "A cada 15 dias", "Todo mês"]],
    ["comissoes.exemplo", "Você pode dar um exemplo de comissão que já pagou?", "Conte só os valores e como chegou neles, sem o nome dos pacientes."]]],
  ["Receitas e atestados", "Para imprimir ou mandar os documentos já preenchidos.", [
    ["documentos.tipos", "Quais documentos você entrega aos pacientes?", "Se usar outro, escreva qual.", ["+Receita", "Pedido de exame", "Atestado", "Declaração de comparecimento", "Orientações depois do tratamento"]],
    ["documentos.modelos", "Você já tem um modelo desses documentos ou papel timbrado?", "Se tiver, envie em branco, sem dados de pacientes.", SN],
    ["documentos.remedios", "Quais orientações você mais repete para os pacientes?", "Elas podem ficar prontas no painel. Se quiser, escreva os textos.", ["+Cuidados depois do procedimento", "Como tomar o remédio", "Repouso", "Alimentação", "Preparo para exame"]],
    ["documentos.certificado", "Os profissionais têm certificado digital para assinar pelo computador?", "", ["Todos têm", "Alguns têm", "Ninguém tem", "Não sei o que é"]],
    ["documentos.controlado", "Vocês receitam antibiótico ou remédio controlado?", "", ["+Antibiótico", "Remédio controlado", "Nenhum dos dois"]]]],
  ["Relatórios", "Um resumo de como foi o mês da clínica.", [
    ["relatorios.decisao", "O que você mais quer saber no fim do mês?", "", ["+Quantas consultas teve", "Quantas faltas", "Horários mais vazios", "Atendimentos mais procurados", "Comparação com o mês passado"]],
    ["relatorios.falta", "Se o paciente cancela em cima da hora, isso conta como falta?", "", SN]]],
  ["Atendente automático no WhatsApp", "Ele responde os pacientes e marca, troca e cancela as consultas sozinho.", [
    ["atendezap.numero", "Ele vai usar o mesmo número dos lembretes?", "Conte se a recepção também conversa por esse número.", ["Sim", "Não", "Não sei"]],
    ["atendezap.jeito", "Como ele deve falar com os pacientes?", "Se quiser, escreva o nome dele.", ["+Mais sério", "Mais próximo", "Com emoji", "Sem emoji"]],
    ["atendezap.perguntas", "O que os pacientes mais perguntam?", "Escreva o que vocês costumam responder.", ["+Preço", "Convênio", "Endereço e estacionamento", "Horários", "Formas de pagamento", "Se o procedimento dói"]],
    ["atendezap.precos", "Ele pode falar os preços e os convênios?", "", ["+Preços", "Convênios", "Nenhum dos dois"]],
    ["atendezap.recepcao", "Se o paciente pedir para falar com uma pessoa, quem da clínica responde?", "Só acontece se ele pedir, para falar de algo que não seja agendamento. Escreva em que horário essa pessoa responde.", ["+O dono ou a dona da clínica", "Recepção", "O profissional que atende"]],
    ["atendezap.volume", "Mais ou menos quantas pessoas chamam a clínica no WhatsApp por mês?", "", ["Até 100", "De 100 a 300", "De 300 a 1.000", "Mais de 1.000", "Não sei"]]]],
  ["Google, redes sociais e anúncios", "Para a Ctrl Code cuidar da divulgação da clínica.", [
    ["marketing.acesso", "Quem cuida das redes sociais da clínica hoje?", "Não escreva senhas.", ["O dono ou a dona da clínica", "Outra pessoa da clínica", "Uma agência", "Ninguém"]],
    ["marketing.publico", "De onde vêm os seus pacientes?", "Escreva os principais bairros e cidades.", ["+Do mesmo bairro", "Da cidade toda", "De cidades vizinhas", "De outros estados"]],
    ["marketing.verba", "Quanto você pensa em gastar por mês com anúncios?", "Esse valor é pago direto ao Google, Instagram ou Facebook.", ["Até R$ 300", "De R$ 300 a R$ 600", "De R$ 600 a R$ 1.000", "Mais de R$ 1.000", "Ainda não sei"]],
    ["marketing.aprova", "Quem vai aprovar as postagens antes de irem para o ar?", "Se for outra pessoa, escreva o nome.", ["O dono ou a dona da clínica", "Outra pessoa da clínica"]]]],
  ["Para terminar", "", [
    ["fim.mais", "Tem mais alguma coisa que você quer contar ou pedir?", ""]]]
];
return PARTES.map(([t, d, ps]) => [t, d, ps.filter(([k]) => !sabidas.includes(k.split("-")[0]) && (!contratou || contratou.includes(k.split(".")[0])))])
  .filter(p => p[2].some(([k]) => k !== "comissoes.paga")); // se a equipe já sabe tudo de comissão, o Sim ou Não também sai
};
window.Perguntas.obrigatorias = ["site.registro", "site.servicos", "site.endereco", "agenda.equipe", "agenda.acessos", "agenda.horarios", "agenda.atendimentos", "agenda.online", "agenda.lembrete", "agenda.numero",
  "financas.formas", "financas.recibo", "comissoes.paga", "comissoes.regra", "comissoes.quando", "documentos.tipos", "atendezap.numero", "atendezap.precos", "atendezap.recepcao", "marketing.aprova"];
