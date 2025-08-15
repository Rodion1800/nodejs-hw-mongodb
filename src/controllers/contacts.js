import createError from 'http-errors';
import {
  getContactByIdService,
  createContactService, 
  updateContactService,
   deleteContactService,
  getContactsPaginatedService,
} from '../services/contacts.js';

export const getAllContacts = async (req, res) => {
  const q = req.validatedQuery || req.query;

  const page = Math.max(parseInt(q.page, 10) || 1, 1);
  const perPageRaw = parseInt(q.perPage, 10) || 10;
  const perPage = Math.min(Math.max(perPageRaw, 1), 100);

  const sortBy = q.sortBy || 'name';
  const sortOrder = q.sortOrder === 'desc' ? 'desc' : 'asc';

  const type = q.type;
  const isFavourite =
    typeof q.isFavourite === 'boolean'
      ? q.isFavourite
      : (typeof q.isFavourite === 'string'
          ? q.isFavourite.toLowerCase() === 'true'
          : undefined);

  const { data, totalItems, totalPages } =
    await getContactsPaginatedService({ page, perPage, sortBy, sortOrder, type, isFavourite, userId: req.user._id, });

  res.status(200).json({
    status: 200,
    message: 'Successfully found contacts!',
    data: {
      data,
      page,
      perPage,
      totalItems,
      totalPages,
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
    },
  });
};


export const getContactById = async (req, res) => {
  const { contactId } = req.params;

  const contact = await getContactByIdService(contactId, req.user._id);

  if (!contact) {
    throw createError(404, 'Contact not found');
  }

  res.status(200).json({
    status: 200,
    message: `Successfully found contact with id ${contactId}!`,
    data: contact,
  });
};



export const createContact = async (req, res, next) => {
  const { name, phoneNumber, email, isFavourite, contactType } = req.body;
  const userId = req.user._id; 

  const photo = req.file ? req.file.path : null;

 const newContact = await createContactService({
  name,
  phoneNumber,
  email,
  isFavourite,
  contactType,
  userId,
  photo,
});

console.log('FILE:', req.file);
console.log('BODY:', req.body);

  res.status(201).json({
    status: 201,
    message: 'Successfully created a contact!',
    data: newContact,
  });
};

export const updateContact = async (req, res) => {
  const { contactId } = req.params;
  const updateData = req.body;

    if (req.file) {
    updateData.photo = req.file.path;
  }

  const updatedContact = await updateContactService(contactId, updateData, req.user._id);

  if (!updatedContact) {
    throw createError(404, 'Contact not found');
  }

  res.status(200).json({
    status: 200,
    message: 'Successfully patched a contact!',
    data: updatedContact,
  });
};

export const deleteContact = async (req, res) => {
  const { contactId } = req.params;

  const deleted = await deleteContactService(contactId, req.user._id);

  if (!deleted) {
    throw createError(404, 'Contact not found');
  }

  res.status(204).send(); 
};

