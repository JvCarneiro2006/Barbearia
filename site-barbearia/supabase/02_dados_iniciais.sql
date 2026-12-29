-- Gerado por gerar-dados.js a partir do config.js
insert into public.unidades (id, nome, endereco, bairro, cidade, referencia, telefone, whatsapp, horarios, ordem) values
  ('augusta', 'Augusta', 'Rua Augusta, 1500', 'Consolação', 'São Paulo, SP', 'Perto do metrô Consolação', '(11) 0000-0001', '5511000000001', '{"0":null,"1":["10:00","20:00"],"2":["10:00","20:00"],"3":["10:00","20:00"],"4":["10:00","21:00"],"5":["10:00","21:00"],"6":["09:00","19:00"]}'::jsonb, 0),
  ('pinheiros', 'Pinheiros', 'Rua dos Pinheiros, 500', 'Pinheiros', 'São Paulo, SP', 'Perto do metrô Fradique Coutinho', '(11) 0000-0002', '5511000000002', '{"0":["10:00","16:00"],"1":null,"2":["10:00","20:00"],"3":["10:00","20:00"],"4":["10:00","20:00"],"5":["10:00","21:00"],"6":["09:00","19:00"]}'::jsonb, 1),
  ('mooca', 'Mooca', 'Rua da Mooca, 2000', 'Mooca', 'São Paulo, SP', 'No miolo da Mooca', '(11) 0000-0003', '5511000000003', '{"0":null,"1":["09:00","19:00"],"2":["09:00","19:00"],"3":["09:00","19:00"],"4":["09:00","19:00"],"5":["09:00","20:00"],"6":["09:00","18:00"]}'::jsonb, 2)
on conflict (id) do nothing;

insert into public.servicos (id, nome, descricao, categoria, preco_centavos, duracao_min, ordem) values
  ('corte', 'Corte', 'Máquina ou tesoura, com lavagem e finalização', 'Cabelo', 6500, 30, 0),
  ('corte-tesoura', 'Corte longo na tesoura', 'Para quem mantém o comprimento e quer forma', 'Cabelo', 8500, 60, 1),
  ('infantil', 'Corte infantil', 'Até 10 anos', 'Cabelo', 5500, 30, 2),
  ('barbixa', 'Barbixa desenhada', 'Cavanhaque marcado na navalha, a especialidade da casa', 'Barba', 4500, 30, 3),
  ('barba', 'Barba completa', 'Aparo, contorno e balm', 'Barba', 5500, 30, 4),
  ('barboterapia', 'Barba com toalha quente', 'Vapor, óleo, navalha e massagem no rosto', 'Barba', 8000, 60, 5),
  ('sobrancelha', 'Sobrancelha', 'Limpeza na navalha ou pinça', 'Cuidados', 2500, 15, 6),
  ('hidratacao', 'Hidratação', 'Para cabelo ou barba ressecados', 'Cuidados', 4000, 30, 7),
  ('pigmentacao', 'Pigmentação de barba', 'Disfarça falhas e fios brancos', 'Cuidados', 6000, 45, 8)
on conflict (id) do nothing;

insert into public.barbeiros (id, nome, bio, unidade_id, retrato, ordem) values
  ('teo', 'Téo Nakamura', 'Degradê e acabamento na navalha', 'augusta', '{"pele":"clara","cabelo":"topete","cor":"preto","barba":"barbixa"}'::jsonb, 0),
  ('wesley', 'Wesley Rocha', 'Crespos, cacheados e desenho', 'augusta', '{"pele":"escura","cabelo":"crespo","cor":"preto","barba":"cheia"}'::jsonb, 1),
  ('caio', 'Caio Brandão', 'Barba longa e toalha quente', 'augusta', '{"pele":"rosada","cabelo":"careca","cor":"ruivo","barba":"longa"}'::jsonb, 2),
  ('bruno', 'Bruno Sampaio', 'Cortes clássicos na tesoura', 'pinheiros', '{"pele":"media","cabelo":"lateral","cor":"castanho","barba":"bigode"}'::jsonb, 3),
  ('davi', 'Davi Monteiro', 'Cabelo comprido e textura', 'pinheiros', '{"pele":"morena","cabelo":"coque","cor":"castanho","barba":"cheia"}'::jsonb, 4),
  ('igor', 'Igor Salles', 'Corte infantil e muita paciência', 'mooca', '{"pele":"clara","cabelo":"degrade","cor":"loiro","barba":"rala","oculos":true}'::jsonb, 5),
  ('nando', 'Nando Farias', 'Trinta anos de navalha', 'mooca', '{"pele":"media","cabelo":"lateral","cor":"grisalho","barba":"barbixa"}'::jsonb, 6)
on conflict (id) do nothing;

