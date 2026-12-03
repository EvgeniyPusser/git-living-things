// Геномы паспортов: id паспорта → его геном на genome.living-things.org.
// Пока список ручной; когда портал начнёт строить черновые геномы, его заменит таблица в базе.
export const genomes = {
  '1b9cae28-9df7-45bd-b57a-645e5a733876': {
    url: 'https://genome.living-things.org/houses/h-01/',
    title: ['Геном живого дома H-01', 'Genome of Living House H-01']
  }
};

export const genomeFor = id => Object.hasOwn(genomes, id) ? genomes[id] : null;
