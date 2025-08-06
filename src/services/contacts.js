import { Contact } from '../models/contactModel.js';

export const getAllContactsService = async () => {
  return Contact.find();
};

export const getContactByIdService = async (contactId) => {
  return Contact.findById(contactId);
};

export const createContactService = async (contactData) => {
  const newContact = await Contact.create(contactData);
  return newContact;
};

export const updateContactService = async (contactId, updateData) => {
  const updatedContact = await Contact.findByIdAndUpdate(
    contactId,
    updateData,
    { new: true } 
  );
  return updatedContact;
};

export const deleteContactService = async (contactId) => {
  return Contact.findByIdAndDelete(contactId);
};