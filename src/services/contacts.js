import { Contact } from '../models/contactModel.js';

export const getAllContactsService = async () => {
  const contacts = await Contact.find();
  return contacts;
};
export const getContactByIdService = async (contactId) => {
    console.log('Requested ID:', contactId);
  return Contact.findById(contactId);
};