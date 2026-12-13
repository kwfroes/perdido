// Catálogo autoral. ids e ordem das opções são contratos persistentes; nunca reutilizar ids.
const scene=(id,category,when,prompt,choices)=>({id,category,when,prompt,choices:choices.map(([label,reply,stance,gift,discovery],i)=>({id:String(i+1),label,reply,stance,...(gift?{gift}:{}),...(discovery?{discovery:true}:{}),...(category==='discovery'?{noGift:true}:{})}))});
// Cada convite é hipotético até o resolvedor confirmar um alvo e a recompensa.
const rumor=(id,when,prompt,ask,reply,decline='Tudo bem. Não precisa procurar nada por minha causa.')=>scene(id,'discovery',when,prompt,[
 [ask,reply,'curious',null,true],
 ['Se conseguir lembrar, agradeço a indicação.','Vou pensar no caminho com calma.','grateful',null,true],
 ['Prefiro deixar isso para outra hora.',decline,'decline']]);
export const VETERAN_DIALOGUES=Object.freeze([
 scene('first-shore','first','first','Você também se perdeu? Pela sua cara, ainda está tentando entender onde veio parar.',[
 ['Você sabe como sair daqui?','Ainda não. Aprendi a viver aqui antes de tentar sair. Comece conhecendo a costa.','curious'],
 ['Há quanto tempo está aqui?','Tempo suficiente para não confiar em toda nuvem bonita. Parei de contar os dias.','curious'],
 ['Prefiro descobrir sozinho.','Justo. Só não confunda independência com pressa. Boa caminhada.','independent']]),
 scene('first-pack','first','first','Essa mochila parece pesada, mas já carreguei coisa demais que não me servia de nada.',[
 ['O que você leva nela?','O que consigo consertar, o que uso e o que não encontro facilmente. O resto deixo.','curious'],
 ['Ainda estou juntando recursos.','Comece pelo necessário. Água e abrigo valem mais que uma coleção de ferramentas.','practical'],
 ['Cada um tem seu jeito.','Tem mesmo. O peso acaba ensinando a gente.','independent']]),
 scene('first-track','first','first','Achei que fosse mais um bicho mexendo na mata. Faz tempo que não encontro alguém por aqui.',[
 ['Também não esperava encontrar você.','Melhor assim. Os encontros que a gente não planeja costumam render boas conversas.','warm'],
 ['Você mora por perto?','Não fico muito tempo no mesmo lugar. Gosto de conhecer os caminhos.','curious'],
 ['Não quero atrapalhar.','Não atrapalha. Eu só estava olhando a vegetação.','respectful']]),
 scene('first-name','first','first','Pode me chamar de viajante. Por aqui, o caminho importa mais que o nome.',[
 ['Prazer em conhecer você.','Igualmente. É bom lembrar que ainda existe gente por aí.','warm'],
 ['Por que não diz seu nome?','Talvez outra hora. Ainda estamos nos conhecendo.','curious'],
 ['Tanto faz, tenho que ir.','Então vá com cuidado. A ilha não vai esperar por ninguém.','distant']]),
 scene('first-pace','first','first','Não precisa correr o dia inteiro. A gente enxerga bem mais quando anda devagar.',[
 ['Estou tentando achar abrigo.','Procure um lugar firme, perto de recursos e longe da água que pode subir.','practical'],
 ['Você anda por onde?','Por onde meus pés conseguem me levar. E às vezes preciso voltar.','curious'],
 ['Gosto de andar rápido.','Economize um pouco de fôlego para quando realmente precisar dele.','independent']]),
 scene('first-company','first','first','Por um instante achei que estivesse sozinho nesta parte da ilha.',[
 ['Quer companhia?','Agradeço, mas tenho meu próprio caminho. Podemos conversar quando nos cruzarmos.','warm'],
 ['Você conhece outras pessoas?','Já cruzei com gente. Cada um tem seus motivos para ficar onde está.','curious'],
 ['Vou continuar minha viagem.','Faça isso. Talvez nossos caminhos se cruzem de novo.','respectful']]),
 scene('first-work','first','first','As primeiras ferramentas que fiz aqui eram tortas. Ainda assim, fizeram o serviço.',[
 ['Estou aprendendo a fabricar.','Uma ferramenta simples que funciona vale mais que uma perfeita que você ainda não fez.','practical'],
 ['Você aprendeu sozinho?','Observando, errando e ouvindo quem sabia mais. Ainda faço as três coisas.','curious'],
 ['Já tenho minhas ferramentas.','Ótimo. Cuide delas; não dá para comprar outra em qualquer esquina.','independent']]),
 scene('first-home','first','first','Perder o rumo é uma coisa. Perder a vontade de andar é outra.',[
 ['Quero voltar para casa.','Eu entendo. Ter um motivo ajuda até quando não sabemos a direção.','warm'],
 ['Quero conhecer este lugar.','Então olhe com atenção. Há lugares que só mostram algo novo na segunda visita.','curious'],
 ['Só quero sobreviver hoje.','Já é um bom plano. Amanhã você pensa no resto.','practical']]),
 scene('again-trail','reunion','return','Olha só quem cruzou meu caminho de novo. Espero que a ilha esteja dando alguma trégua.',[
 ['Estou me virando bem.','Bom ouvir isso. Continue atento, mesmo nos dias tranquilos.','warm'],
 ['Ainda estou aprendendo.','Todos estamos. Não existe vergonha em voltar pelo mesmo caminho.','curious'],
 ['Cada dia aparece um problema.','Escolha um de cada vez. Resolver todos juntos costuma criar mais um.','practical']]),
 scene('again-route','reunion','return','Voltei por uma trilha que conhecia e encontrei coisas que não tinha notado.',[
 ['O que mudou?','Talvez nada. Às vezes somos nós que aprendemos a olhar.','curious'],
 ['Também revisito alguns lugares.','É um bom hábito. Nem todo progresso fica depois do horizonte.','warm'],
 ['Prefiro sempre caminhos novos.','Entendo. Só lembre do caminho de volta.','independent']]),
 scene('again-progress','reunion','return','E então, o que aprendeu desde que nos vimos?',[
 ['A me virar com menos.','Essa é uma das lições mais úteis por aqui.','practical'],
 ['A observar os animais.','Ótimo. O movimento deles diz bastante antes de um barulho chegar.','curious'],
 ['Nada que eu queira contar.','Tudo bem. Não estamos prestando contas um ao outro.','distant']]),
 scene('again-silence','reunion','return','É estranho como a gente acaba reconhecendo alguém num lugar tão grande.',[
 ['Fico feliz em encontrar você.','Também é bom ver um rosto conhecido de vez em quando.','warm'],
 ['Você esteve longe?','Andei bastante. Costumo escolher o caminho na hora.','curious'],
 ['Desta vez estou com pressa.','Então siga. A conversa pode esperar.','respectful']]),
 scene('again-weather','reunion','return','Outro encontro. Parece que temos um jeito parecido de escolher caminhos.',[
 ['Talvez seja sorte.','Talvez. Eu não contaria só com ela para atravessar um rio.','warm'],
 ['Você tem uma rota favorita?','Não uma só. Depende de onde o terreno deixa passar.','curious'],
 ['Não costumo planejar muito.','Às vezes funciona. Guarde pelo menos um plano para voltar.','independent']]),
 scene('again-lessons','reunion','return','Tem dias em que acho que conheço a ilha. Aí ela me lembra que não.',[
 ['O que aconteceu?','Errei um caminho que parecia fácil. Voltar foi melhor que insistir.','curious'],
 ['Já passei por isso.','Então sabe como é. Não precisamos acertar sempre de primeira.','warm'],
 ['Eu confio no meu rumo.','Confie, mas confira também.','independent']]),
 scene('water-low','survival','thirst','Você parece precisar de uma pausa. Água primeiro, caminho depois.',[
 ['Onde procuro água?','Procure um rio ou lago de água doce. Não dependa do mar para matar a sede.','practical'],
 ['Vou abastecer minha cabaça.','Boa. Vale mais levar água antes de precisar dela.','practical'],
 ['Consigo continuar.','Você decide. Só não espere ficar sem forças para parar.','independent']]),
 scene('food-low','survival','hunger','É difícil tomar boas decisões quando o estômago está cobrando atenção.',[
 ['O que você costuma fazer?','Procuro alimento conhecido e preparo o que precisa de fogo. Evito improvisar com fome.','curious'],
 ['Vou procurar comida.','Guarde algum alimento para a próxima caminhada, se puder.','practical'],
 ['Tenho coisas mais urgentes.','Talvez. Mas sem energia até uma tarefa simples demora mais.','independent']]),
 scene('survival-fire','survival','any','Uma fogueira bem colocada resolve mais problemas do que muita ferramenta cara.',[
 ['Onde é melhor montar uma?','Num lugar firme, com espaço e protegido quando possível. Separe combustível antes.','practical'],
 ['Uso mais durante a noite.','Faz sentido. Deixe tudo pronto antes de escurecer.','warm'],
 ['Prefiro não parar.','Leve em conta o frio e o cansaço. Eles não esperam a gente terminar a jornada.','independent']]),
 scene('survival-rest','survival','tired','Às vezes o melhor avanço do dia é parar um pouco.',[
 ['Estou cansado.','Descanse antes de precisar correr ou nadar. É melhor escolher a hora da pausa.','practical'],
 ['Tenho um lugar para dormir.','Ótimo. Um abrigo conhecido dá tranquilidade para sair de novo.','warm'],
 ['Ainda aguento mais.','Nem sempre aguentar é o mesmo que precisar.','independent']]),
 scene('survival-stock','survival','any','Sempre separo o que vou usar hoje do que quero guardar para depois.',[
 ['Como você organiza os recursos?','Primeiro o essencial. Depois penso no que custa muito tempo para conseguir de novo.','practical'],
 ['Costumo carregar tudo.','Já fiz isso. Uma reserva bem guardada ajuda mais que ir e voltar sobrecarregado.','curious'],
 ['Prefiro usar o que encontro.','Trilha boa é assim. Só que nem toda trilha será boa.','independent']]),
 scene('survival-wound','survival','hurt','Não gosto de continuar uma jornada quando estou machucado. A mata não tem pressa.',[
 ['Vou procurar um lugar seguro.','Boa escolha. Coma, beba e descanse antes de testar suas forças de novo.','practical'],
 ['Você já se machucou aqui?','Mais vezes do que gostaria. Aprendi a não piorar um ferimento por teimosia.','curious'],
 ['Preciso continuar.','Evite o que puder de risco. Seu próximo destino pode esperar.','independent']]),
 scene('biome-forest','biome','forest','A mata parece parada quando a gente chega. Fique quieto um pouco e muda tudo.',[
 ['Gosto de observar os animais.','Então procure também as pausas. Nem sempre um bicho está fugindo ou caçando.','curious'],
 ['Eles sempre me percebem.','Experimente se aproximar devagar e dar espaço para não assustá-los.','practical'],
 ['Estou apenas de passagem.','Mesmo assim vale ouvir antes de seguir.','respectful']]),
 scene('biome-dry','biome','dry','Nesta terra seca, não gosto de me afastar muito de onde sei encontrar água.',[
 ['Você prefere outro lugar?','Cada região tem seu encanto. Aqui só precisamos planejar melhor o esforço.','curious'],
 ['Vou levar água comigo.','E procure sombra quando o calor apertar.','practical'],
 ['O calor não me incomoda.','Ótimo, mas não deixe de conferir a sede.','independent']]),
 scene('biome-mangrove','biome','mangrove','No mangue, um caminho que parece bom agora pode estar cheio de água mais tarde.',[
 ['Como escolhe a travessia?','Observo o chão e a maré; se ficar em dúvida, espero ou volto.','practical'],
 ['Gosto desses caranguejos.','Eu também gosto de observá-los. Eles conhecem o ritmo daqui melhor que nós.','curious'],
 ['Vou procurar terra firme.','Parece uma boa decisão.','respectful']]),
 scene('biome-cold','biome','cold','Aqui o vento consegue fazer um caminho curto parecer bem comprido.',[
 ['Como você enfrenta o frio?','Com roupa adequada, pausas e calor quando possível. Planejo a volta antes de sair.','practical'],
 ['Há animais por aqui também.','Sim. Vale a pena parar para olhar, sem assustá-los nem esquecer do frio.','curious'],
 ['Prefiro voltar à costa quente.','Não há problema em escolher outra região.','independent']]),
 scene('nav-shore','navigation','coast','O mar tem dias em que parece convidativo. Nem sempre é um convite que devemos aceitar.',[
 ['Quando devo navegar?','Observe o vento e as condições da embarcação. Se estiver ruim, aguarde.','practical'],
 ['Quero explorar outras ilhas.','Leve o necessário para a volta; a travessia de ida é só metade da viagem.','curious'],
 ['Prefiro andar em terra.','Também gosto de caminhar. Há muito para conhecer sem embarcar.','independent']]),
 scene('nav-mark','navigation','any','Quando encontro um lugar importante, tento reconhecer algo que não vai sair andando.',[
 ['Como você se orienta?','Pelo relevo, margens, pedras grandes e coisas que posso reconhecer de longe.','practical'],
 ['Uso o mapa para me orientar.','Boa. Compare o que vê no mapa com o terreno antes de seguir direto.','warm'],
 ['Costumo explorar sem destino.','É divertido. Ainda assim, saiba pelo menos onde começou.','independent']]),
 scene('nav-return','navigation','any','Chegar longe é fácil quando tudo corre bem. O difícil é lembrar que ainda falta voltar.',[
 ['Costumo planejar a volta.','Então já evitou um dos meus erros mais antigos.','warm'],
 ['Que tipo de erro?','Seguir até ficar sem provisões e descobrir que o caminho de volta também custa.','curious'],
 ['Vou onde der para ir.','Tudo bem. Reserve forças para mudar de ideia.','independent']]),
 scene('climate-rain','climate','rain','Parece que a chuva decidiu andar comigo hoje.',[
 ['Vamos procurar abrigo?','Procure um lugar que realmente proteja. Em chuva forte, uma copa pode não bastar.','practical'],
 ['Gosto de caminhar na chuva.','Eu também, quando posso me secar depois.','warm'],
 ['Espero que passe logo.','Melhor usar a espera a seu favor do que sair com pressa.','respectful']]),
 scene('climate-night','climate','night','Depois que escurece, prefiro não inventar caminho novo.',[
 ['Ainda preciso encontrar abrigo.','Volte a algum ponto conhecido, se puder. Assim não precisa descobrir tudo no escuro.','practical'],
 ['Tenho uma luz comigo.','Ajuda bastante. Só não deixa todos os perigos visíveis.','warm'],
 ['Conheço bem este lugar.','Ótimo. Mesmo assim ande com cuidado.','independent']]),
 scene('climate-clear','climate','clear','Um dia tranquilo é uma boa oportunidade para preparar o próximo.',[
 ['Vou juntar recursos.','Prepare o que geralmente falta quando o tempo muda.','practical'],
 ['Quero aproveitar para explorar.','Aproveite a luz enquanto dura.','curious'],
 ['Hoje pretendo descansar.','Justo. Não precisamos transformar todo dia em uma expedição.','warm']]),
 scene('personal-clock','personal','any','Antes eu vivia olhando o relógio. Agora olho mais para o céu.',[
 ['Sente falta da vida de antes?','De algumas coisas. De outras, nem tanto. Ainda não encontrei uma resposta melhor.','curious'],
 ['Também estou mudando.','Não precisa acontecer tudo de uma vez.','warm'],
 ['Eu ainda quero ir embora.','Entendo. Espero que encontre seu caminho.','respectful']]),
 scene('personal-roots','personal','any','O curioso é que ainda me surpreendo com um caminho, mesmo depois de tanto andar.',[
 ['Nunca pensa em parar?','Penso. Mas sempre aparece alguma coisa que quero entender melhor.','curious'],
 ['Eu gostaria de ter uma casa.','É uma boa ideia. Ter para onde voltar muda a forma de explorar.','warm'],
 ['Eu não penso tão longe.','Não precisa. O próximo passo já é alguma coisa.','practical']]),
 // 0.4.8c — memória, relação e ajuda. IDs anteriores permanecem intactos.
 scene('again-kindness','reunion','lastWarm','Lembrei da nossa conversa. É bom cruzar com alguém que sabe escutar.',[
 ['Também gostei daquela conversa.','Que bom. Não encontramos muita oportunidade de conversar por aqui.','warm'],
 ['E o que anda fazendo?','Continuo andando e observando. Ainda tenho muito para conhecer.','curious'],
 ['Hoje estou com pressa.','Tudo certo. Não vou prender você.','respectful']]),
 scene('again-apology','reunion','lastHostile','Da última vez não terminamos a conversa muito bem. Podemos deixar aquilo para trás?',[
 ['Desculpe pelo meu jeito.','Aceito. Espero que daqui em diante seja diferente.','grateful'],
 ['Vamos começar de novo.','Por mim, tudo bem. Vamos ver como seguimos.','respectful'],
 ['Não tenho nada a dizer a você.','Entendido. Não precisamos conversar.','hostile']]),
 scene('again-food','reunion','lastGift','Espero que o que deixei com você da outra vez tenha sido útil.',[
 ['Foi, muito obrigado.','Bom saber. Gosto de ajudar quando posso.','grateful'],
 ['Ainda estou guardando.','Tudo bem. Use quando fizer sentido para você.','practical'],
 ['Pode me dar mais?','Não posso prometer. Também preciso cuidar do que carrego.','demanding']]),
 scene('again-patience','reunion','cordial','Sempre que nos cruzamos tenho a impressão de que nossa conversa rende alguma coisa.',[
 ['Aprendo muito com você.','Eu também aprendo ouvindo. Ninguém conhece tudo por aqui.','warm'],
 ['Gosto mais de fazer do que falar.','Justo. Às vezes um gesto vale mais que uma conversa.','independent'],
 ['Vamos falar de outra coisa.','Claro. O que interessa é seguirmos bem.','respectful']]),
 scene('again-distance','reunion','longBreak','Fazia tempo que nossos caminhos não se cruzavam. Como andam as coisas?',[
 ['Fiquei conhecido em outros lugares.','Tomara que tenha encontrado boa gente ao longo do caminho.','warm'],
 ['Continuei explorando.','Há sempre mais um caminho para conhecer.','curious'],
 ['Prefiro não contar.','Tudo bem. Não preciso saber de tudo.','distant']]),
 scene('again-regions','reunion','otherRegion','Interessante encontrar você tão longe de onde nos vimos antes.',[
 ['Estou conhecendo outras regiões.','Viajar muda o jeito de olhar para o lugar de onde saímos.','curious'],
 ['Foi uma travessia difícil.','Respeite o mar. Nem toda viagem precisa começar hoje.','practical'],
 ['Quero seguir sozinho.','Claro. Boa sorte com o próximo trecho.','respectful']]),
 scene('survival-medicine','survival','hurt','Não tente resolver tudo no mesmo dia quando o corpo está pedindo descanso.',[
 ['Vou cuidar dos ferimentos.','Ótimo. Procure segurança antes de continuar.','practical'],
 ['Você tem algo que ajude?','Posso conferir o que tenho comigo.','request','medicine'],
 ['Não preciso de conselho.','Está bem. Cuide-se como julgar melhor.','distant']]),
 scene('survival-water','survival','thirst','Você não precisa carregar o mundo inteiro. Mas água merece espaço nessa mochila.',[
 ['Tem água sobrando?','Deixe-me ver o que ainda posso dividir.','request','water'],
 ['Vou procurar uma fonte.','Boa ideia. Planeje também a água para a volta.','practical'],
 ['Estou bem, obrigado.','Tudo certo. Vá com calma.','decline']]),
 scene('survival-meal','survival','hunger','Quando a comida aperta, eu tento não desperdiçar nem a lenha.',[
 ['Tem alguma provisão?','Vou conferir se ainda tenho algo sobrando.','request','food'],
 ['Vou pescar ou colher frutos.','Ótimo. Faça uma pausa para preparar o que conseguir.','practical'],
 ['Deixe suas provisões consigo.','Agradeço. Também preciso chegar ao meu próximo destino.','decline']]),
 scene('survival-nightfall','survival','night','Na primeira noite que passei aqui, subestimei o quanto faria falta um lugar seco.',[
 ['Estou procurando abrigo.','Procure terreno firme e alguma proteção antes de escurecer mais.','practical'],
 ['Você dorme onde pode?','Quando encontro um lugar seguro. Não faço questão de conforto.','curious'],
 ['Já tenho onde dormir.','Então aproveite. Saber onde descansar faz diferença.','warm']]),
 scene('biome-bird','biome','forest','Reparei como a mata muda quando os pássaros percebem movimento.',[
 ['Como chega perto deles?','Devagar, sem fazer movimentos bruscos. Às vezes é melhor só observar.','curious'],
 ['Gosto de ver os animais de longe.','É um bom jeito de descobrir o que fazem sem interferência.','warm'],
 ['Estou procurando outra coisa.','Então siga. Só preste atenção no caminho.','respectful']]),
 scene('biome-dryshade','biome','dry','Na terra seca, uma sombra boa é quase um ponto de encontro.',[
 ['Você descansa nessas árvores?','Quando posso. Não vale gastar toda a energia no calor.','curious'],
 ['Vou ficar um pouco por aqui.','Boa pausa. Depois o caminho rende mais.','practical'],
 ['O sol não me preocupa.','Só preste atenção ao que seu corpo está dizendo.','independent']]),
 scene('biome-mangroveroot','biome','mangrove','Essas raízes fazem a gente escolher cada passo.',[
 ['Você conhece bem o mangue?','O suficiente para não achar que conheço tudo. A maré muda os caminhos.','curious'],
 ['Vou observar antes de atravessar.','Isso. Preste atenção também onde poderá voltar.','practical'],
 ['Já sei me virar aqui.','Ótimo. Respeite mesmo assim o ritmo da água.','independent']]),
 scene('biome-coldbirds','biome','cold','Mesmo neste frio há vida se movimentando. Gosto de observar de onde os animais vêm.',[
 ['Também procuro animais diferentes.','Então reserve tempo para olhar. Nem todo encontro precisa de uma ação.','warm'],
 ['Prefiro manter distância.','É razoável. Principalmente quando não conhece o bicho.','respectful'],
 ['Estou preocupado com o frio.','Então priorize calor e abrigo. A observação fica para outra hora.','practical']]),
 scene('biome-shore','biome','coast','Às vezes fico na praia só olhando a mudança das ondas.',[
 ['O mar acalma você?','Em dias bons, sim. Em outros, ele merece mais respeito do que admiração.','curious'],
 ['Gosto de caminhar perto da água.','A costa ajuda a se orientar. Só não esqueça onde começa o terreno firme.','warm'],
 ['Não tenho tempo para parar.','Tudo bem. Talvez outra hora.','respectful']]),
 scene('nav-weather','navigation','coast','O vento decide uma parte da viagem, mesmo quando a gente tem bons remos.',[
 ['Prefiro esperar um dia melhor.','Costuma ser a decisão mais sensata.','practical'],
 ['Você conhece bons barcos?','Conheço a diferença que um casco reforçado faz num mar ruim.','curious'],
 ['Vou tentar mesmo assim.','É sua escolha. Saiba quando voltar.','independent']]),
 scene('nav-distance','navigation','visited','Viajar entre regiões faz a gente perceber quanto ainda falta para conhecer.',[
 ['Já explorei mais de uma.','Bom. Não deixe um lugar conhecido desaparecer da sua memória.','warm'],
 ['Quero chegar ainda mais longe.','Prepare-se antes de depender do próximo desembarque.','practical'],
 ['Prefiro minha ilha.','Ter um lugar de referência também é uma boa escolha.','independent']]),
 scene('nav-tools','navigation','any','Uma boa ferramenta não precisa fazer todo o trabalho. Só precisa fazer o trabalho certo.',[
 ['Você costuma levar ferramentas extras?','Só quando o terreno ou o tempo da viagem justificam.','curious'],
 ['Preciso repor alguma ferramenta.','Posso conferir se tenho uma reserva simples.','request','tool'],
 ['As minhas ainda servem.','Ótimo. Continue cuidando delas.','practical']]),
 scene('village-respect','village','village','Quando passo perto de uma comunidade, procuro chegar sem pressa e sem fazer exigências.',[
 ['Também gosto de conversar com moradores.','Ouvir antes de pedir ajuda abre boas conversas.','warm'],
 ['Quero aprender com eles.','Procure quem conhece o assunto. Cada pessoa tem sua experiência.','curious'],
 ['Prefiro evitar visitas.','Tudo bem. Respeitar o espaço alheio também importa.','respectful']]),
 scene('village-work','village','village','Gosto de observar como uma comunidade se organiza. Sempre encontro alguma coisa que não tinha pensado.',[
 ['Eles podem ensinar muito.','Sim. Não confunda experiência com obrigação de ensinar.','warm'],
 ['Quem devo procurar?','Depende do que você quer aprender. Converse com gente de ofícios diferentes.','curious'],
 ['Só preciso de suprimentos.','Então seja claro e respeite a decisão de quem os oferece.','practical']]),
 scene('personal-listen','personal','cordial','Aprendi a ouvir antes de dar conselhos. Ainda estou aprendendo a ficar calado na hora certa.',[
 ['Acho que você faz isso bem.','Obrigado. Tento, pelo menos.','warm'],
 ['Nem sempre é fácil.','Principalmente quando achamos que já temos a resposta.','curious'],
 ['Eu diria que fala demais.','Pode ser. Vou considerar o recado.','distant']]),
 scene('personal-before','personal','trusted','Não me esqueço completamente da vida que tinha antes. Mas descobri coisas boas mesmo estando perdido.',[
 ['O que mais mudou?','Passei a valorizar mais o tempo e as conversas que tenho.','curious'],
 ['Espero que consiga encontrar seu caminho.','Obrigado. Espero o mesmo para você.','warm'],
 ['Não quero falar do passado.','Está bem. O presente já ocupa bastante espaço.','respectful']]),
 scene('personal-fail','personal','cordial','Às vezes faço uma escolha errada e só percebo depois de andar muito.',[
 ['Acontece comigo também.','Então somos dois. O importante é conseguir voltar e aprender.','warm'],
 ['Como decide quando desistir?','Quando insistir começa a trazer mais risco que benefício.','curious'],
 ['Eu quase nunca volto atrás.','Espero que isso funcione melhor para você do que funcionou para mim.','independent']]),
 scene('personal-help','personal','trusted','Não gosto de dever favores. Também não gosto de cobrar os que faço.',[
 ['Ajuda não precisa virar dívida.','Concordo. É bom saber que pensamos parecido.','warm'],
 ['Tentarei ajudar alguém quando puder.','Esse é um gesto que vale muito por aqui.','generous'],
 ['Cada um cuida de si.','Entendo. Só não esqueça que às vezes precisamos uns dos outros.','independent']]),
 scene('gift-water','gift','giftWater','Tenho mania de levar água a mais quando consigo. Talvez ainda tenha uma cabaça sobrando.',[
 ['Aceito, se puder dividir.','Vou olhar na mochila.','accept','water'],
 ['Guarde para sua viagem.','Tudo bem. Obrigado por pensar nisso.','decline'],
 ['Me dê logo a água.','Eu ajudo quando posso, não quando mandam.','demanding']]),
 scene('gift-food','gift','giftFood','Costumo separar um pouco de comida para imprevistos. Posso ver se dá para dividir.',[
 ['Obrigado, aceito.','Vou conferir o que ainda tenho.','accept','food'],
 ['Não precisa, tenho como conseguir.','Tudo bem. Boa sorte na procura.','decline'],
 ['Preciso de tudo que você tem.','Não posso comprometer minhas próprias provisões.','demanding']]),
 scene('gift-material','gift','giftMaterial','Encontrei alguns materiais pelo caminho. Talvez me sobre algo útil para você.',[
 ['Seria de grande ajuda.','Deixe-me ver o que posso separar.','accept','material'],
 ['Prefiro juntar meus próprios materiais.','Boa. Assim conhece melhor o terreno.','decline'],
 ['Só aceito coisa valiosa.','Nesse caso, talvez seja melhor seguir viagem.','hostile']]),
 scene('gift-light','gift','giftLight','Sempre procuro guardar alguma forma de iluminar o caminho.',[
 ['Tem uma tocha sobrando?','Vou conferir. Não gosto de prometer antes de procurar.','accept','light'],
 ['Tenho iluminação suficiente.','Ótimo. Então estamos preparados.','decline'],
 ['Quero tudo que tiver.','Não posso sair daqui sem a minha própria luz.','demanding']]),
 scene('gift-medicine','gift','giftMedicine','Se pudesse evitar um ferimento, eu evitaria. Mas às vezes é preciso cuidar dele depois.',[
 ['Tem algum recurso de cuidado?','Vou ver se tenho alguma coisa útil sobrando.','accept','medicine'],
 ['Vou cuidar disso no meu abrigo.','Tudo bem. Faça uma pausa antes de prosseguir.','decline'],
 ['Não preciso ouvir você.','Respeito sua escolha. Boa viagem.','distant']]),
 scene('gift-tool','gift','giftTool','Às vezes levo alguma ferramenta simples de reserva, para não ficar sem opção.',[
 ['Posso ficar com uma, se sobrar?','Vou conferir o que realmente consigo dispensar.','accept','tool'],
 ['As minhas estão em condições.','Ótimo. Não faz sentido levar o que não precisa.','decline'],
 ['Quero a melhor ferramenta que você tem.','Minhas ferramentas de trabalho ficam comigo.','demanding']]),
 scene('gift-trust','gift','giftTrusted','Gosto de ajudar quem encontro, quando tenho mais do que preciso.',[
 ['Qualquer coisa já ajuda.','Vou separar algo se houver sobra.','accept','any'],
 ['Hoje estou bem, obrigado.','Então guarde suas forças para amanhã.','decline'],
 ['Está me devendo por ter vindo.','Não fizemos acordo nenhum. Vou seguir meu caminho.','hostile']]),
 scene('gift-rope','gift','giftMaterial','Um pedaço de corda acaba sendo útil em quase toda viagem.',[
 ['Você consegue me ceder um pouco?','Vou ver se tenho material que posso dividir.','accept','material'],
 ['Ainda estou aprendendo a fazer corda.','É uma boa habilidade para praticar perto de casa.','practical'],
 ['Guarde a sua.','Combinado.','decline']]),
 scene('gift-hunger','gift','giftFood','Quando penso nas minhas primeiras viagens, lembro de quanta fome passei por falta de preparo.',[
 ['Preciso de ajuda com comida.','Deixe-me conferir se tenho algo sobrando.','accept','food'],
 ['Vou me organizar melhor.','Comece guardando alguma provisão antes de sair.','practical'],
 ['Não quero sua comida.','Tudo bem. Não vou insistir.','decline']]),
 scene('gift-neutral','gift','giftReady','Não costumo carregar coisas só para acumular. Quando sobra, às vezes divido.',[
 ['Aceito o que puder dispensar.','Vou dar uma olhada na mochila.','accept','any'],
 ['Obrigado, mas estou bem.','Sem problema. Vá com cuidado.','decline'],
 ['Então entregue alguma coisa boa.','Não sou obrigado a dar nada.','demanding']]),
 scene('climate-wet','climate','rain','Roupa molhada e vento fazem a caminhada ficar bem mais desconfortável.',[
 ['Vou procurar um lugar para me secar.','Boa ideia. Espere o pior passar, se puder.','practical'],
 ['Ainda tenho muito que andar.','Planeje uma pausa no meio do caminho.','practical'],
 ['Essa chuva nem me incomoda.','Tomara que continue assim.','independent']]),
 scene('climate-cold','climate','cold','No frio, gosto de deixar o caminho de volta resolvido antes de me afastar.',[
 ['Vou levar roupa adequada.','Boa. Não conte só com a sorte para se aquecer.','practical'],
 ['O frio daqui me surpreendeu.','É assim mesmo. Conhecer a região leva tempo.','warm'],
 ['Prefiro ir embora logo.','Então escolha um caminho seguro.','respectful']]),
 scene('conflict-space','conflict','reserved','Prefiro conversas tranquilas. Não precisamos ficar discutindo a cada encontro.',[
 ['Tudo bem, vamos conversar em paz.','Agradeço. É assim que prefiro também.','respectful'],
 ['Desculpe se fui inconveniente.','Aceito. Podemos tentar de novo.','grateful'],
 ['Não me interessa o que prefere.','Então não vou prolongar a conversa.','hostile']]),
 scene('conflict-boundary','conflict','reserved','Nem sempre posso ajudar. Espero que isso não seja motivo para outro desentendimento.',[
 ['Entendo, você tem seus limites.','Obrigado por entender.','respectful'],
 ['Quero me dar melhor com você.','Vamos ver como as coisas seguem.','warm'],
 ['Você deveria me dar alguma coisa.','Não funciona assim.','demanding']]),
 scene('conflict-pride','conflict','lastHostile','Tenho meus próprios motivos para andar por aqui. Não quero atrapalhar o seu caminho.',[
 ['Fui grosseiro. Desculpe.','Tudo bem. Prefiro deixar a conversa antiga para trás.','grateful'],
 ['Cada um segue o seu caminho.','Concordo. Podemos conviver sem problema.','independent'],
 ['Então saia da frente.','Pode seguir. Não vou discutir com você.','hostile']]),
 scene('farewell-path','farewell','any','Preciso seguir antes que o dia termine. Ainda quero observar mais um pouco desta região.',[
 ['Boa viagem. Espero reencontrá-lo.','Obrigado. Talvez nos vejamos numa outra trilha.','warm'],
 ['Até uma próxima.','Cuide-se.','respectful'],
 ['Também preciso seguir.','Então vamos em frente.','independent']]),

 rumor('discovery-pack','discoveryReady','Já precisei esconder parte da mochila numa caverna. Talvez ainda consiga lembrar onde.','Lembra de qual caverna?','Deixe-me pensar no caminho.'),
 rumor('discovery-rope','discoveryReady','Às vezes deixo materiais protegidos da chuva em lugares secos.','Onde costuma deixar?','Vou tentar lembrar de algum lugar daqui.'),
 rumor('discovery-turn','discoveryReady','Numa das minhas caminhadas precisei aliviar o peso da mochila.','Pode me contar onde?','Preciso ter certeza antes de dizer.'),
 rumor('discovery-dark','discoveryReady','Entrei em algumas cavernas por aqui. Uma delas serviu de depósito por um tempo.','Posso procurar os pertences?','Talvez. Deixe-me lembrar da entrada.'),
 rumor('discovery-rest','discoveryReady','Conheço alguns esconderijos antigos. Nem sempre vale a pena revisitar todos.','Queria conhecer um deles.','Vou considerar um que você consiga alcançar.'),
 rumor('discovery-dry','discoveryReady','Material molhado dá trabalho. Eu costumava deixar uma reserva em lugares protegidos.','Há alguma reserva nesta região?','Vou recorrer à memória, não quero inventar.'),
 rumor('discovery-path','discoveryReady','Às vezes sigo tão longe que esqueço o que deixei no caminho.','E se eu procurar por você?','Se achar um lugar confiável, pode ficar com o que encontrar.'),
 rumor('discovery-light','discoveryReady','Uma tocha já me poupou muito trabalho procurando coisas guardadas no escuro.','Conhece algum esconderijo?','Talvez ainda lembre de um nesta região.'),
 rumor('discovery-map','discoveryReady','Não marco tudo no mapa. Alguns lugares guardo só na cabeça.','Consegue me ensinar um caminho?','Vou tentar me orientar daqui.'),
 rumor('discovery-stone','discoveryReady','Sempre reparo nas entradas de pedra. Podem ser úteis para guardar coisas.','Tem alguma que eu possa explorar?','Deixe-me confirmar qual conheço.'),
 rumor('discovery-trust','discoveryTrusted','Já nos encontramos tantas vezes que acho que posso dividir mais do que conselhos.','O que tem em mente?','Talvez eu conheça um estoque que lhe seja útil.'),
 rumor('discovery-reserve','discoveryTrusted','Separei algumas reservas quando achei que ficaria muito tempo nesta região.','Posso aproveitar uma dessas reservas?','Se lembrar de uma que ainda faça sentido, sim.'),
 rumor('discovery-work','discoveryTrusted','O material que sobra de um trabalho pode servir para outro, principalmente aqui.','Onde poderia encontrar material?','Vou pensar no que deixei pelo caminho.'),
 rumor('discovery-north','discoveryTrusted','Você já mostrou que sabe se virar. Talvez consiga visitar um dos meus antigos esconderijos.','Qual deles você recomenda?','Vou tentar achar um que não seja difícil demais.'),
 rumor('discovery-kit','discoveryTrusted','Nem tudo que guardei era comida. Algumas reservas levavam dias para juntar.','Aceitaria dividir uma delas?','Vou lembrar de um lugar. Não prometo o conteúdo.'),
 rumor('discovery-favor','discoveryTrusted','Prefiro que alguém use o que deixei para trás a ver tudo se perder com o tempo.','Posso procurar por você.','Se encontrar o caminho certo, o que estiver lá é seu.'),
 scene('survival-ration','survival','hunger','Quando falta comida, eu paro e penso no que consigo buscar sem gastar mais energia do que tenho.',[
 ['Vou procurar algo por perto.','Boa ideia. Não se afaste demais sem saber como voltar.','practical'],
 ['Já passei fome nesta ilha.','Se puder, mantenha uma pequena reserva para os próximos dias.','warm'],
 ['Vou seguir mesmo assim.','Respeite seus limites.','independent']]),
 scene('survival-short-rest','survival','tired','Não gosto de andar exausto. Um descanso curto às vezes muda o rumo do dia.',[
 ['Vou parar um pouco.','Escolha um lugar onde consiga ver o entorno.','practical'],
 ['Você também se cansa?','Claro. Só aprendi a reconhecer a hora de parar.','curious'],
 ['Estou com pressa.','Então pelo menos preste atenção ao caminho.','independent']]),
 scene('biome-roots','biome','mangrove','No mangue, eu olho para as raízes antes de escolher onde pisar.',[
 ['A maré me preocupa.','Observe o nível da água e não conte com o mesmo caminho na volta.','practical'],
 ['É um lugar bonito.','Gosto de parar e observar quando posso.','warm'],
 ['Prefiro um chão firme.','É compreensível.','independent']]),
 scene('biome-shadow','biome','forest','A mata parece silenciosa quando a gente passa rápido, mas raramente está parada.',[
 ['O que você observa?','Movimento entre folhas, rastros e mudanças no chão.','curious'],
 ['Também gosto de observar.','Então não tenha pressa de atravessar.','warm'],
 ['Preciso seguir.','Vá com cuidado.','independent']]),
 scene('biome-cold-walk','biome','cold','Neste vento, prefiro caminhar devagar e ter um lugar seguro para voltar.',[
 ['O frio está atrapalhando.','Procure proteção e acompanhe sua temperatura.','practical'],
 ['Você prefere o calor?','Prefiro estar preparado para o lugar onde estou.','curious'],
 ['Estou bem assim.','Que continue assim.','respectful']]),
 scene('nav-shoreline','navigation','coast','Gosto de reconhecer a costa antes de entrar na mata.',[
 ['Como você se orienta?','Reparo no formato da praia e em pontos que consigo reconhecer de longe.','curious'],
 ['Vou tentar fazer isso.','É uma boa forma de encontrar o caminho de volta.','practical'],
 ['Uso meu próprio método.','O importante é funcionar.','independent']]),
 scene('nav-revisit','navigation','visited','Voltar a um lugar conhecido não é perder tempo. Às vezes vejo coisas que deixei passar.',[
 ['Também gosto de voltar.','É bom saber que ainda há algo para descobrir.','warm'],
 ['Prefiro novas regiões.','Só não deixe de preparar o retorno.','practical'],
 ['Depende do lugar.','Concordo.','respectful']]),
 scene('nav-wait-weather','navigation','rain','Eu evitaria decidir uma travessia só olhando o mar por alguns segundos.',[
 ['Como você decide?','Espero um pouco, observo o vento e penso na embarcação que tenho.','curious'],
 ['Vou esperar melhorar.','Não há vergonha em esperar.','practical'],
 ['Ainda quero navegar.','Então leve o risco a sério.','independent']]),
 scene('village-listen','village','village','Quando visito uma vila, tento escutar mais do que falar.',[
 ['O que costuma perguntar?','Sobre caminhos e sobre o que as pessoas fazem por aqui.','curious'],
 ['Também gosto de conhecer moradores.','É um jeito de aprender sem sair procurando tudo sozinho.','warm'],
 ['Prefiro evitar visitas.','Cada um tem seu ritmo.','independent']]),
 scene('village-rhythm','village','village','Repare em como os moradores trabalham. Cada pessoa tem seu próprio ritmo.',[
 ['Vou observar melhor.','Às vezes se aprende só de acompanhar a rotina.','practical'],
 ['Você costuma ajudar?','Quando posso e quando a ajuda é bem-vinda.','curious'],
 ['Cada um com seu trabalho.','Justo.','independent']]),
 scene('village-differences','village','village','Não suponha que todo morador pensa igual só porque mora na mesma vila.',[
 ['Faz sentido.','Uma conversa calma ajuda a perceber as diferenças.','respectful'],
 ['Como ganhar confiança?','Respeite o espaço e ouça o que a pessoa tem a dizer.','curious'],
 ['Não conheço muita gente.','Pode começar aos poucos.','warm']]),
 scene('personal-observation','personal','cordial','Às vezes fico olhando uma planta por vários minutos. Gosto de descobrir detalhes.',[
 ['O que você procura?','Nada específico. Só quero prestar atenção.','curious'],
 ['Também gosto disso.','Talvez seja por isso que nos cruzamos tanto.','warm'],
 ['Eu passaria direto.','Não tem problema.','independent']]),
 scene('personal-bag','personal','trusted','Se pudesse carregar tudo que considero interessante, não conseguiria caminhar.',[
 ['O que mais valoriza?','Coisas que me ajudam a perceber e conhecer o mundo.','curious'],
 ['Entendo bem.','É bom ter alguém que entenda.','warm'],
 ['Levo só o útil.','É uma boa escolha.','respectful']]),
 scene('gift-fiber','gift','giftMaterial','Fazer uma reserva de materiais simples costuma ajudar nos dias apertados.',[
 ['Tem algo que possa dividir?','Vou olhar o que tenho sobrando.','request','material'],
 ['Já tenho bastante, obrigado.','Então conserve uma parte.','decline'],
 ['Deveria me dar o que carrega.','Prefiro não agir por obrigação.','demanding']]),
 scene('climate-sky','climate','clear','O céu está aberto. Aproveito estes intervalos para arrumar o que ficou pendente.',[
 ['Vou organizar meus recursos.','Boa. Assim sobra mais tempo para explorar.','practical'],
 ['Gosto desses dias.','Eu também.','warm'],
 ['Só quero continuar andando.','Bom caminho.','independent']]),
 scene('conflict-calm','conflict','reserved','Não precisamos concordar em tudo para conversar.',[
 ['Podemos começar de novo.','Sim. O que passou não precisa definir o próximo encontro.','grateful'],
 ['Vou respeitar sua opinião.','Agradeço.','respectful'],
 ['Nem quero conversar.','Então seguimos cada um para seu lado.','hostile']]),

 scene('nav-prepare-return','navigation','visited','Quando preparo uma viagem, penso também no que vou encontrar na volta.',[
 ['O que você considera primeiro?','O estado da embarcação, a distância e o lugar onde posso desembarcar.','curious'],
 ['É fácil esquecer a volta.','Já aconteceu comigo. Hoje tento não sair sem pensar nisso.','warm'],
 ['Eu decido durante a viagem.','Só deixe margem para mudar de ideia.','independent']]),
 scene('village-quiet','village','village','Uma vila tem seus momentos de trabalho e seus momentos de descanso. Gosto de chegar sem incomodar.',[
 ['Também procuro respeitar o horário.','Isso vale mais do que muita conversa.','respectful'],
 ['Você costuma ficar muito tempo?','O suficiente para ouvir e aprender. Depois retomo o caminho.','curious'],
 ['Vou passar rapidamente.','Então aproveite o tempo que tiver.','practical']]),
 scene('village-knowledge','village','village','Já aprendi muita coisa simplesmente ouvindo quem conhece o lugar em que vive.',[
 ['Vou conversar com os moradores.','Escute com atenção. Cada pessoa tem experiências diferentes.','practical'],
 ['Gosto de aprender com as pessoas.','É uma das coisas boas de encontrar companhia no caminho.','warm'],
 ['Prefiro aprender por tentativa.','Aprendemos assim também.','independent']]),
 scene('village-visit','village','village','Não chego a uma comunidade esperando que todos me recebam do mesmo jeito.',[
 ['Cada pessoa tem seu próprio jeito.','Exatamente. Confiança leva tempo.','respectful'],
 ['Como você se apresenta?','Com calma, sem exigir nada de ninguém.','curious'],
 ['Eu não costumo conversar muito.','Nem toda visita precisa ser longa.','independent']]),
 scene('personal-silence','personal','cordial','Tem dias em que gosto de caminhar sem dizer uma palavra.',[
 ['O silêncio faz bem.','Às vezes escuto coisas que não ouviria de outra forma.','warm'],
 ['Você sente falta de companhia?','Em alguns momentos, sim. Em outros, aprecio a tranquilidade.','curious'],
 ['Eu gosto de conversar.','Também gosto, quando acontece naturalmente.','respectful']]),
 scene('personal-small','personal','trusted','Já percebi que as pequenas descobertas são as que mais lembro depois.',[
 ['De quais você se lembra?','De trilhas, de plantas que nunca tinha visto e de conversas inesperadas.','curious'],
 ['Eu também guardo esses momentos.','Que bom. Nem tudo precisa virar uma grande conquista.','warm'],
 ['Quero descobrir lugares maiores.','Também há beleza nisso.','independent']]),
 scene('personal-changes','personal','cordial','Nem sempre tenho o mesmo destino quando começo a andar. Às vezes mudo de ideia.',[
 ['Você segue a curiosidade?','Muitas vezes. Mas também presto atenção aos riscos.','curious'],
 ['Gosto de mudar de caminho.','Só lembre de ter uma forma de voltar.','practical'],
 ['Prefiro seguir um plano.','Um plano pode ser muito útil.','respectful']]),
 scene('personal-time','personal','trusted','Não me preocupo tanto em saber quantos dias já passei por aqui.',[
 ['O que importa para você?','O que aprendo e as pessoas que encontro pelo caminho.','curious'],
 ['Espero que continue viajando.','Enquanto puder caminhar, vou continuar.','warm'],
 ['Ainda conto os meus dias.','Cada um encontra um jeito de passar por isso.','respectful']]),
 scene('gift-spare','gift','giftTrusted','Se você precisar de alguma coisa, posso ver o que está sobrando na minha mochila.',[
 ['Se puder dividir, agradeço.','Vou conferir o que posso dispensar.','grateful','any'],
 ['Estou bem equipado, obrigado.','Ótimo. Então guarde seus recursos.','decline'],
 ['Dê tudo o que tiver.','Não. Também preciso cuidar de mim.','demanding']]),
 scene('climate-nightfall','climate','night','À noite, gosto de ouvir o que acontece ao redor antes de continuar.',[
 ['Também fico atento à noite.','É um bom hábito quando não se conhece o lugar.','warm'],
 ['Vou procurar um lugar seguro.','Escolha um canto protegido e tenha uma luz à mão.','practical'],
 ['Prefiro andar no escuro.','Não se arrisque sem necessidade.','independent']]),
 scene('climate-pause','climate','rain','Se a chuva aperta, não me incomodo em adiar o que estava fazendo.',[
 ['Vou procurar abrigo também.','Aproveite a pausa para organizar suas coisas.','practical'],
 ['Gosto de ouvir a chuva.','Em um lugar seguro, eu também.','warm'],
 ['Não quero parar agora.','Só não se esqueça de cuidar de si.','independent']]),
 scene('conflict-respect','conflict','reserved','Já nos cruzamos algumas vezes. Não precisamos concordar em tudo, mas respeito é importante.',[
 ['Tem razão. Vou respeitar seu espaço.','Agradeço. Podemos conversar sem discussão.','respectful'],
 ['Desculpe se passei dos limites.','Obrigado por dizer isso.','grateful'],
 ['Não mudei de opinião.','Tudo bem, vou seguir meu caminho.','independent']]),
 scene('conflict-next','conflict','lastHostile','Prefiro não carregar uma discussão de um encontro para o outro.',[
 ['Quero deixar isso para trás também.','Então vamos conversar de outro jeito.','warm'],
 ['Peço desculpas pelo que falei.','Tudo bem. Agradeço.','grateful'],
 ['Não quero falar com você.','Respeito isso.','distant']]),
 scene('farewell-rest','farewell','clear','Acho que vou descansar um pouco mais adiante, se encontrar um lugar tranquilo.',[
 ['Até a próxima.','Boa viagem.','respectful'],
 ['Foi bom encontrar você.','Foi bom conversar também.','warm'],
 ['Então vou seguir.','Cuide-se.','independent']]),
 scene('farewell-horizon','farewell','visited','Ainda tenho muito caminho pela frente. Talvez nos cruzemos em outra região.',[
 ['Espero reencontrá-lo.','Quem sabe? O mundo é grande, mas os caminhos se cruzam.','warm'],
 ['Boa caminhada.','A você também.','respectful'],
 ['Tenho meus próprios caminhos.','Então aproveite a jornada.','independent']]),
 scene('farewell-quiet','farewell','any','Vou retomar a caminhada. Gosto de aproveitar um pouco do dia sem pressa.',[
 ['Foi bom conversar com você.','Igualmente. Até outra hora.','warm'],
 ['Não vou tomar mais seu tempo.','Agradeço. Vá com cuidado.','respectful'],
 ['Até.','Até.','independent']]),

 // Assuntos sobre os companheiros: não disputam presentes nem pistas.
 ...[
  scene('cats-present','companions','catPresent','Ela não perde uma oportunidade de explorar. Às vezes sou eu que tenho de acompanhar o ritmo dela.',[
   ['Como ela se chama?','Eva. É minha companheira de viagem. Pequena, mas cheia de energia.','curious'],
   ['Ela parece gostar de correr.','Gosta. Quando fica quieta por muito tempo, desconfio que encontrou algo interessante.','warm'],
   ['Vou deixar vocês seguirem.','Boa caminhada.','respectful']]),
  scene('cats-dolly','companions','catDollyPresent','Essa é Dolly. Se achar um lugar confortável, logo se acomoda e fica olhando tudo.',[
   ['Ela gosta de brincar?','Gosta, mas não abre mão de um bom descanso.','warm'],
   ['Que pelagem bonita.','Ela é toda peluda, até o queixo cinza é marcante.','curious'],
   ['Vou deixá-la descansar.','Ela agradeceria, se pudesse falar.','respectful']]),
  scene('cats-twins','companions','catTwinsPresent','Marvel e Marvin são irmãos. Onde um vai, o outro costuma ir também, mas têm jeitos bem diferentes.',[
   ['Qual deles é mais carinhoso?','Marvel, o tigrado. Marvin, de pelo preto, prefere que respeitem seu espaço.','curious'],
   ['Eles são inseparáveis?','Quase sempre estão juntos. Cada um explora do seu jeito.','warm'],
   ['Vou respeitar o espaço deles.','Marvin vai gostar disso.','respectful']]),
  scene('cats-lesson-present','companions','catLessonPresent','Repare como meus gatos se aproximam quando querem. Com gatos, a pressa quase nunca ajuda.',[
   ['Como posso ganhar a confiança de um gato-do-mato?','Vou contar o que aprendi com eles.','curious'],
   ['Prefiro deixá-los viver em paz.','É uma boa escolha também. Respeitar a distância faz diferença.','respectful'],
   ['Talvez outra hora.','Claro. Seguimos viagem.','decline']]),
  scene('cats-lesson-memory','companions','catLessonMemory','Lembra dos meus gatos? Aprendi muito observando o jeito deles de se aproximar.',[
   ['Pode me ensinar a aproximar de um gato-do-mato?','Posso. O segredo é ter paciência e não forçar o contato.','curious'],
   ['Gosto de observá-los de longe.','Às vezes é o melhor que podemos fazer.','warm'],
   ['Vamos falar disso outra hora.','Tudo bem.','decline']]),
 ].map(d=>({...d,choices:d.choices.map(c=>({...c,noGift:true,...(d.id.startsWith('cats-lesson-')&&c.id==='1'?{lesson:true}:{})}))})),

]);
export const VETERAN_DIALOGUE_BY_ID=Object.freeze(Object.fromEntries(VETERAN_DIALOGUES.map(d=>[d.id,d])));
