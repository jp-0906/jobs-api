const Job = require('../models/Job.js');
const { BadRequestError, NotFoundError } = require('../errors');
const { StatusCodes } = require('http-status-codes');

async function getAllJobs(req, res) {
    const createdBy = req.user.userId;

    const jobs = await Job.find({ createdBy }).sort('createdAt');
    res.status(StatusCodes.OK).json({ success: true, nbHits: jobs.length, jobs });
}

async function getJob(req, res) {
    const { user: { userId: createdBy }, params: { id: jobId } } = req;
    const job = await Job.findOne({ _id: jobId, createdBy });

    if (!job) {
        throw new NotFoundError(`No job with id: ${jobId}`);
    }

    res.status(StatusCodes.OK).json({ success: true, job });
}

async function createJob(req, res) {
    const { 
        user: { userId: createdBy }, 
        body: { company, position }
    } = req;
    const jobObject = { company, position, createdBy };

    if (!company || !position) {
        throw new BadRequestError('Company or Position fields cannot be empty');
    }

    const job = await Job.create(jobObject);

    res.status(StatusCodes.CREATED).json({ success: true, job });
}

async function updateJob(req, res) {
    const { 
        user: { userId: createdBy }, 
        params: { id: jobId },
        body: { company, position, status }
    } = req;
    const jobObject = { company, position };

    if (!company || !position) {
        throw new BadRequestError('Company or Position fields cannot be empty');
    }
    if (status) {
        Object.assign(jobObject, { status });
    }

    const job = await Job.findOne({ _id: jobId, createdBy });

    if (!job) {
        throw new NotFoundError(`No job with id: ${jobId}`);
    }

    const updatedJob = await Job.findOneAndUpdate(
        { _id: jobId, createdBy }, 
        jobObject, 
        { 
            runValidators: true,
            returnDocument: 'after' 
        }
    );

    res.status(StatusCodes.OK).json({ success: true, updatedJob });
}

async function deleteJob(req, res) {
    const { user: { userId: createdBy }, params: { id: jobId } } = req;
    const job = await Job.findOne({ _id: jobId, createdBy });

    if (!job) {
        throw new NotFoundError(`No job with id: ${jobId}`);
    }

    const deletedJob = await Job.findOneAndDelete({ _id: jobId, createdBy });

    res.status(StatusCodes.OK).json({
        success: true,
        msg: 'Job is deleted',
        deletedJob
    });
}

module.exports = {
    getAllJobs,
    getJob,
    createJob,
    updateJob,
    deleteJob
};