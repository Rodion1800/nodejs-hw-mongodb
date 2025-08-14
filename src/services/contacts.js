import { Contact } from '../models/contactModel.js';

export const getAllContactsService = async () => {
  return Contact.find();
};

export const getContactByIdService = async (contactId, userId) => {
  return Contact.findOne({ _id: contactId, userId });
};

export const createContactService = async (contactData) => {
  const newContact = await Contact.create(contactData);
  return newContact;
};

export const updateContactService = async (contactId, updateData, userId) => {
  return Contact.findOneAndUpdate(
    { _id: contactId, userId },
    updateData,
    { new: true }
  );
};

export const deleteContactService = async (contactId, userId) => {
  return Contact.findOneAndDelete({ _id: contactId, userId });
};
export const getContactsPaginatedService = async ({ page, perPage, sortBy, sortOrder, type, isFavourite, userId }) => {
  const skip = (page - 1) * perPage;

 
  const sort = {};
  if (sortBy) sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const filter = {userId};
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