import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export function useWhatsApp() {
  const [config, setConfig] = useState({
    centralNumber: '5511921858990',
    msgVoucher: 'Olá equipe Hunter Club! 🍻\nEmiti meu *Voucher Happy Hour (17h às 19h)* com armário reservado:\n\n- Nome: {nome}\n- WhatsApp: {whatsapp}\n- E-mail: {email}\n- CPF: {cpf}\n- Emissão: {geracao}\n- Validade: *{validade}*\n- Código do Voucher: *{codigo}*\n\n⚠️ *Ciente da regra:* O valor promocional de R$ 15,00 + 1 drink vale para entrada e abertura de comanda das 17h às 19h. Caso eu chegue ou abra a comanda após as 19h, pagarei o valor integral da entrada, mas continuo ganhando o meu drink!',
    msgIngresso: 'Olá equipe Hunter Club,\nFiz uma compra de ingresso antecipado pelo site, pode confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Evento: {evento}\n- Data: {data}\n- Voucher: {codigo}\n\n*Orientações para o cliente:*\n- Apresente esta mensagem na entrada para validação na portaria.\n- O ingresso é pessoal, intransferível e é válido exclusivamente na data do evento.',
    msgLocacao: 'Olá equipe Hunter Club,\nQuero trazer meu evento / fazer uma reserva no Hunter Club, podem confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Tipo: {tipo}\n- Valor: {valor}\n- Agendamento: {data}\n- Horário: {horario}\n- Voucher: *{codigo}*',
    msgLoja: 'Olá equipe Hunter Club,\nFiz uma compra na loja pelo site, pode confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Itens: {itens}\n- Envio: {envio}\n- Prazo: {prazo}',
    msgAcessorios: 'Olá equipe Hunter Club,\nFiz uma solicitação de reserva de acessórios, podem confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Itens: {itens}',
    msgGeral: 'Olá equipe Hunter Club,\nVim pelo site!\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Assunto: {assunto}\n- Tipo: {classificacao}',
    msgResgateVip: 'Olá equipe Hunter Club,\nResgatei o voucher VIP para sábado, pode me confirmar?\n\nNome: {nome}\nWhatsApp: {whatsapp}\nE-mail: {email}\nVoucher: {codigo}\n\nEvento: {evento}\nData: {data}',
    msgMassagem: 'Olá equipe Hunter Club,\nFiz uma solicitação de agendamento pelo site, podem confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Tipo: {tipo}\n- Valor: {valor}\n- Agendamento: {data}\n- Horário: {horario}',
    msgBarbearia: 'Olá equipe Hunter Club,\nFiz uma solicitação de agendamento pelo site, podem confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Tipo: {tipo}\n- Valor: {valor}\n- Agendamento: {data}\n- Horário: {horario}\n- Voucher: *{codigo}*'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const snap = await getDoc(doc(db, 'system_settings', 'whatsapp_config'));
        if (snap.exists()) {
          setConfig(prev => ({ ...prev, ...snap.data() }));
        }
      } catch (err) {
         console.error('Falha ao buscar config do WhatsApp', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  return { config, loading };
}
