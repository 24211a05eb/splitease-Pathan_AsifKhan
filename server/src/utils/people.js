import Person from '../models/Person.js'

export const PERSON_NAME_COLLATION = { locale: 'en', strength: 2 }

export function findPersonByName(name) {
  return Person.findOne({ name }).collation(PERSON_NAME_COLLATION)
}

export function serializePerson(person) {
  return {
    id: person._id.toString(),
    name: person.name,
  }
}
