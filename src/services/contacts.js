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
export const getContactsPaginatedService = async ({ page, perPage, sortBy, sortOrder, type, isFavourite }) => {
  const skip = (page - 1) * perPage;

 
  const sort = {};
  if (sortBy) sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const filter = {};
  if (type) filter.contactType = type;
  if (typeof isFavourite === 'boolean') filter.isFavourite = isFavourite;

   const [data, totalItems] = await Promise.all([
    Contact.find(filter)
      .collation({ locale: 'uk', strength: 2 })
      .sort(sort)
      .skip(skip)
      .limit(perPage),
    Contact.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / perPage);

  return { data, totalItems, totalPages };
};